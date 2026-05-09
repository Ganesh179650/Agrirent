const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Create rental request (farmer only)
router.post('/', authenticateToken, requireRole('farmer'), (req, res) => {
  try {
    const { listing_id, start_date, start_time, acres, message } = req.body;
    const farmerId = req.user.id;

    // Debug logging
    console.log('Request body:', req.body);

    // Validation
    if (!listing_id || !start_date || !start_time || !acres) {
      return res.status(400).json({ error: 'Listing ID, start date, start time, and acres are required' });
    }

    // Check if listing exists and is available
    const listing = db.prepare('SELECT * FROM listings WHERE id = ? AND status = ?').get(listing_id, 'available');
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found or not available' });
    }

    // Prevent self-rental
    if (listing.owner_id === farmerId) {
      return res.status(400).json({ error: 'Cannot rent your own equipment' });
    }

    // Validate date
    const start = new Date(start_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(start.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    if (start < today) {
      return res.status(400).json({ error: 'Start date cannot be in the past' });
    }

    // Calculate total price based on acres
    const acresNum = parseFloat(acres);
    if (isNaN(acresNum) || acresNum <= 0) {
      return res.status(400).json({ error: 'Invalid acres value' });
    }
    const totalPrice = acresNum * listing.price;

    // Check for overlapping requests on same date
    const overlapping = db.prepare(`
      SELECT * FROM requests 
      WHERE listing_id = ? 
      AND status = 'accepted'
      AND start_date = ?
    `).get(listing_id, start_date);

    if (overlapping) {
      return res.status(409).json({ error: 'This equipment is already booked for the selected date' });
    }

    const requestId = uuidv4();
    db.prepare(`
      INSERT INTO requests (id, listing_id, farmer_id, owner_id, start_date, start_time, acres, message, total_price)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(requestId, listing_id, farmerId, listing.owner_id, start_date, start_time || null, acresNum, message || null, totalPrice);

    const request = db.prepare(`
      SELECT r.*, l.title as listing_title, l.images, u.name as owner_name
      FROM requests r
      JOIN listings l ON r.listing_id = l.id
      JOIN users u ON r.owner_id = u.id
      WHERE r.id = ?
    `).get(requestId);

    request.images = JSON.parse(request.images || '[]');

    res.status(201).json({
      message: 'Rental request sent successfully',
      request
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ error: 'Server error creating request' });
  }
});

// Get farmer's requests
router.get('/farmer', authenticateToken, requireRole('farmer'), (req, res) => {
  try {
    const farmerId = req.user.id;
    const { status } = req.query;

    let query = `
      SELECT r.*, l.title as listing_title, l.images, l.price, l.price_unit, u.name as owner_name, u.phone as owner_phone
      FROM requests r
      JOIN listings l ON r.listing_id = l.id
      JOIN users u ON r.owner_id = u.id
      WHERE r.farmer_id = ?
    `;
    const params = [farmerId];

    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.created_at DESC';

    const requests = db.prepare(query).all(...params);

    const parsedRequests = requests.map(req => ({
      ...req,
      images: JSON.parse(req.images || '[]'),
      owner_phone: req.status === 'accepted' ? req.owner_phone : null
    }));

    res.json({ requests: parsedRequests });
  } catch (error) {
    console.error('Get farmer requests error:', error);
    res.status(500).json({ error: 'Server error fetching requests' });
  }
});

// Get owner's incoming requests
router.get('/owner', authenticateToken, requireRole('owner'), (req, res) => {
  try {
    const ownerId = req.user.id;
    const { status } = req.query;

    let query = `
      SELECT r.*, l.title as listing_title, l.images, l.price, l.price_unit, 
             u.name as farmer_name, u.phone as farmer_phone, u.location as farmer_location
      FROM requests r
      JOIN listings l ON r.listing_id = l.id
      JOIN users u ON r.farmer_id = u.id
      WHERE r.owner_id = ?
    `;
    const params = [ownerId];

    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }

    query += ` ORDER BY 
      CASE r.status 
        WHEN 'pending' THEN 1 
        WHEN 'accepted' THEN 2 
        ELSE 3 
      END, 
      r.created_at DESC`;

    const requests = db.prepare(query).all(...params);

    const parsedRequests = requests.map(req => ({
      ...req,
      images: JSON.parse(req.images || '[]'),
      farmer_phone: req.status === 'accepted' ? req.farmer_phone : null
    }));

    res.json({ requests: parsedRequests });
  } catch (error) {
    console.error('Get owner requests error:', error);
    res.status(500).json({ error: 'Server error fetching requests' });
  }
});

// Update request status (owner only - accept/reject)
router.put('/:id/status', authenticateToken, requireRole('owner'), (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const ownerId = req.user.id;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be accepted or rejected' });
    }

    // Verify ownership
    const request = db.prepare('SELECT * FROM requests WHERE id = ? AND owner_id = ?').get(id, ownerId);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ error: 'Request has already been processed' });
    }

    db.prepare('UPDATE requests SET status = ? WHERE id = ?').run(status, id);

    // If accepted, update listing status and reject overlapping requests
    if (status === 'accepted') {
      db.prepare('UPDATE listings SET status = ? WHERE id = ?').run('rented', request.listing_id);

      // Reject other pending requests for same listing on same date
      db.prepare(`
        UPDATE requests 
        SET status = 'rejected'
        WHERE listing_id = ? 
        AND id != ?
        AND status = 'pending'
        AND start_date = ?
      `).run(request.listing_id, id, request.start_date);
    }

    const updatedRequest = db.prepare(`
      SELECT r.*, l.title as listing_title, u.name as farmer_name
      FROM requests r
      JOIN listings l ON r.listing_id = l.id
      JOIN users u ON r.farmer_id = u.id
      WHERE r.id = ?
    `).get(id);

    res.json({
      message: `Request ${status} successfully`,
      request: updatedRequest
    });
  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({ error: 'Server error updating request' });
  }
});

// Complete request (farmer only)
router.put('/:id/complete', authenticateToken, requireRole('farmer'), (req, res) => {
  try {
    const { id } = req.params;
    const farmerId = req.user.id;

    // Verify ownership and status
    const request = db.prepare('SELECT * FROM requests WHERE id = ? AND farmer_id = ?').get(id, farmerId);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.status !== 'accepted') {
      return res.status(400).json({ error: 'Only accepted requests can be completed' });
    }

    // Update request status to completed
    db.prepare('UPDATE requests SET status = ? WHERE id = ?').run('completed', id);

    // Update listing status to available
    db.prepare('UPDATE listings SET status = ? WHERE id = ?').run('available', request.listing_id);

    const updatedRequest = db.prepare(`
      SELECT r.*, l.title as listing_title, u.name as owner_name
      FROM requests r
      JOIN listings l ON r.listing_id = l.id
      JOIN users u ON r.owner_id = u.id
      WHERE r.id = ?
    `).get(id);

    res.json({
      message: 'Work completed successfully',
      request: updatedRequest
    });
  } catch (error) {
    console.error('Complete request error:', error);
    res.status(500).json({ error: 'Server error completing request' });
  }
});

// Cancel request (farmer only)
router.put('/:id/cancel', authenticateToken, requireRole('farmer'), (req, res) => {
  try {
    const { id } = req.params;
    const farmerId = req.user.id;

    // Verify ownership and status
    const request = db.prepare('SELECT * FROM requests WHERE id = ? AND farmer_id = ?').get(id, farmerId);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.status !== 'accepted') {
      return res.status(400).json({ error: 'Only accepted requests can be cancelled' });
    }

    // Update request status to cancelled
    db.prepare('UPDATE requests SET status = ? WHERE id = ?').run('cancelled', id);

    // Update listing status back to available
    db.prepare('UPDATE listings SET status = ? WHERE id = ?').run('available', request.listing_id);

    const updatedRequest = db.prepare(`
      SELECT r.*, l.title as listing_title, u.name as owner_name
      FROM requests r
      JOIN listings l ON r.listing_id = l.id
      JOIN users u ON r.owner_id = u.id
      WHERE r.id = ?
    `).get(id);

    res.json({
      message: 'Request cancelled successfully',
      request: updatedRequest
    });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({ error: 'Server error cancelling request' });
  }
});

// Get request details
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = db.prepare(`
      SELECT r.*, 
             l.title as listing_title, l.description as listing_description, l.images, l.price, l.price_unit,
             l.location as listing_location, l.latitude, l.longitude,
             farmer.name as farmer_name, farmer.phone as farmer_phone, farmer.location as farmer_location,
             owner.name as owner_name, owner.phone as owner_phone
      FROM requests r
      JOIN listings l ON r.listing_id = l.id
      JOIN users farmer ON r.farmer_id = farmer.id
      JOIN users owner ON r.owner_id = owner.id
      WHERE r.id = ? AND (r.farmer_id = ? OR r.owner_id = ?)
    `).get(id, userId, userId);

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    request.images = JSON.parse(request.images || '[]');
    
    if (request.status !== 'accepted') {
      request.farmer_phone = null;
      request.owner_phone = null;
    }

    res.json({ request });
  } catch (error) {
    console.error('Get request details error:', error);
    res.status(500).json({ error: 'Server error fetching request' });
  }
});

// Get dashboard stats (earnings for owner, activity for farmer)
router.get('/stats/dashboard', authenticateToken, (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let stats = {};

    if (role === 'owner') {
      // Owner stats
      const totalListings = db.prepare('SELECT COUNT(*) as count FROM listings WHERE owner_id = ?').get(userId).count;
      const activeListings = db.prepare("SELECT COUNT(*) as count FROM listings WHERE owner_id = ? AND status = 'available'").get(userId).count;
      const totalRequests = db.prepare('SELECT COUNT(*) as count FROM requests WHERE owner_id = ?').get(userId).count;
      const pendingRequests = db.prepare("SELECT COUNT(*) as count FROM requests WHERE owner_id = ? AND status = 'pending'").get(userId).count;
      
      const earningsResult = db.prepare(`
        SELECT COALESCE(SUM(total_price), 0) as total
        FROM requests 
        WHERE owner_id = ? AND status = 'completed'
      `).get(userId);
      
      const monthlyEarnings = db.prepare(`
        SELECT strftime('%Y-%m', created_at) as month, COALESCE(SUM(total_price), 0) as total
        FROM requests 
        WHERE owner_id = ? AND status = 'completed' AND created_at >= date('now', '-6 months')
        GROUP BY month
        ORDER BY month
      `).all(userId);

      stats = {
        totalListings,
        activeListings,
        totalRequests,
        pendingRequests,
        totalEarnings: earningsResult.total,
        monthlyEarnings
      };
    } else {
      // Farmer stats
      const totalRequests = db.prepare('SELECT COUNT(*) as count FROM requests WHERE farmer_id = ?').get(userId).count;
      const pendingRequests = db.prepare("SELECT COUNT(*) as count FROM requests WHERE farmer_id = ? AND status = 'pending'").get(userId).count;
      const acceptedRequests = db.prepare("SELECT COUNT(*) as count FROM requests WHERE farmer_id = ? AND status = 'accepted'").get(userId).count;
      const activeRentals = db.prepare(`
        SELECT COUNT(*) as count 
        FROM requests 
        WHERE farmer_id = ? AND status = 'accepted' AND start_date >= date('now')
      `).get(userId).count;

      const totalSpent = db.prepare(`
        SELECT COALESCE(SUM(total_price), 0) as total
        FROM requests 
        WHERE farmer_id = ? AND status = 'completed'
      `).get(userId);

      stats = {
        totalRequests,
        pendingRequests,
        acceptedRequests,
        activeRentals,
        totalSpent: totalSpent.total
      };
    }

    res.json({ stats });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Server error fetching stats' });
  }
});

module.exports = router;
