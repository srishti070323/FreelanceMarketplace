const Gig = require("../models/Gig");
// Create Gig (Freelancer Only)
exports.createGig = async (req, res) => {
  try {
    const { title, description, category, price, deliveryTime } = req.body;

    const newGig = await Gig.create({
      title,
      description,
      category,
      price: Number(price),
      deliveryTime: Number(deliveryTime),
      freelancer: req.user.id,
    });

    const populated = await newGig.populate("freelancer", "username email");

    // ✅ return direct gig object
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Gigs with optional Search/Filter/Sorting + optional Pagination
exports.getAllGigs = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, page, limit, sort } = req.query;

    const query = {};

    if (category) query.category = category;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    let gigsQuery = Gig.find(query).populate("freelancer", "username email");

    // Sorting
    // sort=latest | priceAsc | priceDesc
    if (sort === "latest") gigsQuery = gigsQuery.sort({ createdAt: -1 });
    if (sort === "priceAsc") gigsQuery = gigsQuery.sort({ price: 1 });
    if (sort === "priceDesc") gigsQuery = gigsQuery.sort({ price: -1 });

    // ✅ Pagination ONLY if user sends page/limit
    const shouldPaginate = page || limit;
    if (shouldPaginate) {
      const pageNum = Number(page) || 1;
      const limitNum = Number(limit) || 10;
      const skip = (pageNum - 1) * limitNum;
      gigsQuery = gigsQuery.skip(skip).limit(limitNum);
    }

    const gigs = await gigsQuery;
    res.json(gigs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Gig
exports.getGigById = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id).populate(
      "freelancer",
      "username email"
    );

    if (!gig) {
      return res.status(404).json({ message: "Gig not found" });
    }

    res.json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Gig (Owner Only)
exports.deleteGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({ message: "Gig not found" });
    }

    if (gig.freelancer.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await gig.deleteOne();

    res.json({ message: "Gig deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Update Gig (Owner Only)
exports.updateGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({ message: "Gig not found" });
    }

    if (gig.freelancer.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updatedGig = await Gig.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate("freelancer", "username email");

    // ✅ return direct gig object
    res.json(updatedGig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};