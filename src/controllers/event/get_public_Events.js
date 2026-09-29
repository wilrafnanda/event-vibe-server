import Event from "../../models/eventModel.js";

// @route   GET /api/events/public
// @desc    Get the most recent public (upcoming) events
// @access  Public
export const getPublicEvents = async (req, res) => {
  try {
    const {
      limit = 10,
      page = 1,
      category,
      search,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit))); // cap at 50
    const skip = (pageNum - 1) * limitNum;

    // Build filter — only return upcoming events visible to the public
    const filter = { status: "upcoming" };

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { eventName: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }

    const [events, total] = await Promise.all([
      Event.find(filter)
        .populate("host", "name email organizationName")
        .sort({ createdAt: -1 }) // most recent first
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Event.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: "Public events fetched successfully",
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
      data: events,
    });
  } catch (error) {
    console.error("Get public events error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
