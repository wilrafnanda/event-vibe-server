import Event from "../../models/eventModel.js";

// Event controller placeholders / handlers will go here

// @route   POST /api/events
// @desc    Create a new event
// @access  Private (Host)
export const createEvent = async (req, res) => {
  try {
    const {
      eventName,
      title, // fallback if client passes title
      description,
      category,
      price,
      location,
      image,
      startDate,
      endDate,
      date, // fallback
      startTime, // fallback
      endTime, // fallback
      status,
      host: hostFromBody,
    } = req.body;

    const host = req.hostId || req.eventHost?._id || hostFromBody;
    const finalEventName = eventName || title;
    const finalStartDate = startDate || date || startTime;
    const finalEndDate = endDate || endTime || date;

    // Required fields validation matching eventModel
    if (!host) {
      return res.status(400).json({
        success: false,
        message: "Host ID is required to create an event",
      });
    }

    if (!finalEventName || !category || !finalStartDate || !finalEndDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide eventName, category, startDate, and endDate",
      });
    }

    const event = await Event.create({
      host,
      eventName: finalEventName,
      description,
      category,
      price,
      image,
      location,
      startDate: new Date(finalStartDate),
      endDate: new Date(finalEndDate),
      status: status || "upcoming",
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (error) {
    console.error("Create event error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};



// @route   GET /api/events/getAllEvents
// @desc    Get all events belonging to a particular host
// @access  Private (Host)
export const hostEvents = async (req, res) => {
  try {
    const hostId = req.hostId || req.eventHost?._id || req.query.hostId;

    if (!hostId) {
      return res.status(400).json({
        success: false,
        message: "Host ID is required to fetch host events",
      });
    }

    const events = await Event.find({ host: hostId })
      .populate("host", "name email organizationName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Events fetched successfully",
      count: events.length,
      data: events,
    });
  } catch (error) {
    console.error("Get all events error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};
  
