// Import the Event model so this controller can search the events collection.
import Event from "../../models/eventModel.js";
import mongoose from "mongoose";

// @route   GET /api/events/public
// @desc    Get the most recent public (upcoming) events
// @access  Public
// Express passes the incoming request in req and uses res to send the response.
export const getPublicEvents = async (req, res) => {
  try {
    // Read optional filters and pagination settings from the URL query string.
    // Defaults are used when page or limit is not provided.
    const {
      limit = 20,
      page = 1,
      category,
      search,
    } = req.query;

    // Convert a query-string value to a positive whole number.
    // Return the supplied default if it was omitted, or null if it is invalid.
    const parsePositiveInteger = (value, defaultValue) => {
      if (value === undefined) {
        return defaultValue;
      }

      // Query-string values arrive as text, so convert them before validating.
      const parsed = Number(value);
      return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
    };

    // Validate page and limit before using them in the database query.
    const pageNum = parsePositiveInteger(page, 1);
    const requestedLimit = parsePositiveInteger(limit, 20);
    if (pageNum === null || requestedLimit === null) {
      // Tell the client how to correct invalid pagination parameters.
      return res.status(400).json({
        success: false,
        message: "Page and limit must be positive integers",
      });
    }

    // Limit each response to at most 50 events, even if a larger limit is requested.
    const limitNum = Math.min(50, requestedLimit);

    // Calculate how many matching events to skip to reach the requested page.
    // For example, page 2 with 20 events per page skips the first 20 events.
    const skip = (pageNum - 1) * limitNum;

    // Start with upcoming events only; add category and search conditions below.
    const filter = { status: "upcoming" };

    // Escape regular-expression symbols so search text is treated as ordinary text.
    const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // If category was supplied, match the whole category name without case sensitivity.
    if (typeof category === "string" && category.trim()) {
      filter.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i",
      };
    }

    // If search text was supplied, match it anywhere in the event name or category.
    // The "i" option makes these matches case-insensitive.
    if (typeof search === "string" && search.trim()) {
      const escapedSearch = escapeRegex(search.trim());
      filter.$or = [
        { eventName: { $regex: escapedSearch, $options: "i" } },
        { category: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Fetch the requested page and count all matching events at the same time.
    const [events, total] = await Promise.all([
      // Find matching events, include selected host details, and sort newest first.
      Event.find(filter)
        .populate("host", "name email organizationName")
        .sort({ createdAt: -1 })
        // Skip results from earlier pages, then return no more than limitNum events.
        .skip(skip)
        .limit(limitNum)
        // Return plain JavaScript objects instead of full Mongoose documents.
        .lean(),
      // Count all events matching the filters, not only the events on this page.
      Event.countDocuments(filter),
    ]);

    // Send the events and pagination details back to the client as JSON.
    res.status(200).json({
      success: true,
      message: "Public events fetched successfully",
      pagination: {
        // Total number of matching events across every page.
        total,
        // Current page and the number of events returned per page.
        page: pageNum,
        limit: limitNum,
        // Round up so any remaining events are included in the final page.
        totalPages: Math.ceil(total / limitNum),
      },
      // The events found for this page.
      data: events,
    });
  } catch (error) {
    // Log unexpected failures for server-side troubleshooting.
    console.error("Get public events error:", error);
    // Return an error response instead of leaving the request unanswered.

    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const event = await Event.findById(id)
      .populate("host", "name email organizationName")
      .lean();

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event fetched successfully",
      data: event,
    });
  } catch (error) {
    console.error("Get event by ID error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
