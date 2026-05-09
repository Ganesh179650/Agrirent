const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Get all listings with filters
router.get('/', (req, res) => {
  try {
    const { category, location, minPrice, maxPrice, status, search } = req.query;

    let query = `
      SELECT l.*, u.name as owner_name
      FROM listings l
      JOIN users u ON l.owner_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'all') {
      query += ' AND l.status = ?';
      params.push(status);
    }

    if (category) {
      query += ' AND l.category = ?';
      params.push(category);
    }

    if (location) {
      query += ' AND (l.location LIKE ? OR u.location LIKE ?)';
      params.push(`%${location}%`, `%${location}%`);
    }

    if (minPrice) {
      query += ' AND l.price >= ?';
      params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
      query += ' AND l.price <= ?';
      params.push(parseFloat(maxPrice));
    }

    if (search) {
      query += ' AND (l.title LIKE ? OR l.description LIKE ? OR l.category LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY l.created_at DESC';

    const listings = db.prepare(query).all(...params);

    // Parse images JSON
    const parsedListings = listings.map(listing => ({
      ...listing,
      images: JSON.parse(listing.images || '[]')
    }));

    res.json({ listings: parsedListings });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ error: 'Server error fetching listings' });
  }
});

// Get single listing
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const listing = db.prepare(`
      SELECT l.*, u.name as owner_name, u.location as owner_location
      FROM listings l
      JOIN users u ON l.owner_id = u.id
      WHERE l.id = ?
    `).get(id);

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    listing.images = JSON.parse(listing.images || '[]');

    res.json({ listing });
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({ error: 'Server error fetching listing' });
  }
});

// Create listing (owner only)
router.post('/', 
  authenticateToken, 
  requireRole('owner'),
  upload.array('images', 5),
  (req, res) => {
    try {
      const { title, category, description, price, price_unit, location, latitude, longitude } = req.body;
      const ownerId = req.user.id;

      // Validation
      if (!title || !category || !price || !location) {
        // Clean up uploaded files if validation fails
        if (req.files) {
          req.files.forEach(file => {
            require('fs').unlinkSync(file.path);
          });
        }
        return res.status(400).json({ error: 'Title, category, price, and location are required' });
      }

      // Process images
      const images = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

      const listingId = uuidv4();
      db.prepare(`
        INSERT INTO listings (id, owner_id, title, category, description, price, price_unit, location, latitude, longitude, images)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        listingId,
        ownerId,
        title,
        category,
        description || null,
        parseFloat(price),
        price_unit || 'acre',
        location,
        latitude ? parseFloat(latitude) : null,
        longitude ? parseFloat(longitude) : null,
        JSON.stringify(images)
      );

      const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
      listing.images = JSON.parse(listing.images || '[]');

      res.status(201).json({
        message: 'Listing created successfully',
        listing
      });
    } catch (error) {
      console.error('Create listing error:', error);
      res.status(500).json({ error: 'Server error creating listing' });
    }
  }
);

// Update listing (owner only)
router.put('/:id',
  authenticateToken,
  requireRole('owner'),
  upload.array('images', 5),
  (req, res) => {
    try {
      const { id } = req.params;
      const ownerId = req.user.id;
      const { title, category, description, price, price_unit, location, latitude, longitude, status, existing_images } = req.body;

      // Verify ownership
      const existingListing = db.prepare('SELECT * FROM listings WHERE id = ? AND owner_id = ?').get(id, ownerId);
      if (!existingListing) {
        if (req.files) {
          req.files.forEach(file => require('fs').unlinkSync(file.path));
        }
        return res.status(404).json({ error: 'Listing not found or not owned by you' });
      }

      // Process images - combine existing with new
      let images = existing_images ? JSON.parse(existing_images) : JSON.parse(existingListing.images || '[]');
      if (req.files && req.files.length > 0) {
        const newImages = req.files.map(file => `/uploads/${file.filename}`);
        images = [...images, ...newImages].slice(0, 5); // Max 5 images
      }

      db.prepare(`
        UPDATE listings 
        SET title = COALESCE(?, title),
            category = COALESCE(?, category),
            description = COALESCE(?, description),
            price = COALESCE(?, price),
            price_unit = COALESCE(?, price_unit),
            location = COALESCE(?, location),
            latitude = COALESCE(?, latitude),
            longitude = COALESCE(?, longitude),
            status = COALESCE(?, status),
            images = ?
        WHERE id = ? AND owner_id = ?
      `).run(
        title,
        category,
        description,
        price ? parseFloat(price) : null,
        price_unit,
        location,
        latitude ? parseFloat(latitude) : null,
        longitude ? parseFloat(longitude) : null,
        status,
        JSON.stringify(images),
        id,
        ownerId
      );

      const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
      listing.images = JSON.parse(listing.images || '[]');

      res.json({
        message: 'Listing updated successfully',
        listing
      });
    } catch (error) {
      console.error('Update listing error:', error);
      res.status(500).json({ error: 'Server error updating listing' });
    }
  }
);

// Delete listing (owner only)
router.delete('/:id', authenticateToken, requireRole('owner'), (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Verify ownership and get images
    const listing = db.prepare('SELECT * FROM listings WHERE id = ? AND owner_id = ?').get(id, ownerId);
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found or not owned by you' });
    }

    // Delete associated images
    const images = JSON.parse(listing.images || '[]');
    const fs = require('fs');
    const path = require('path');
    images.forEach(imgPath => {
      const fullPath = path.join(__dirname, '..', '..', imgPath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    });

    // Delete listing (cascades to requests)
    db.prepare('DELETE FROM listings WHERE id = ? AND owner_id = ?').run(id, ownerId);

    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ error: 'Server error deleting listing' });
  }
});

// Get owner's listings
router.get('/my/listings', authenticateToken, requireRole('owner'), (req, res) => {
  try {
    const ownerId = req.user.id;

    const listings = db.prepare(`
      SELECT l.*,
        (SELECT COUNT(*) FROM requests WHERE listing_id = l.id AND status = 'pending') as pending_requests
      FROM listings l
      WHERE l.owner_id = ?
      ORDER BY l.created_at DESC
    `).all(ownerId);

    const parsedListings = listings.map(listing => ({
      ...listing,
      images: JSON.parse(listing.images || '[]')
    }));

    res.json({ listings: parsedListings });
  } catch (error) {
    console.error('Get my listings error:', error);
    res.status(500).json({ error: 'Server error fetching listings' });
  }
});

module.exports = router;
