import mongoose from "mongoose";
import User from "../../models/userModel.js";
import bcrypt from "bcryptjs";


export const  updateEmailPassswword = async (req,res) => {

  try {
    const { email, password } = req.body;
    const updates = {};

    if (email) updates.email = email
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(password, salt);
    }

    const user = await User.findByIdAndUpdate(
       req.userId, // from the auth middleware
      { $set: updates },
      { returnDocument: 'after' }
    ).select('-password'); // don't return password
    res.status(200).json({
      success: true,
      message : `the user ${user.name} credidentials has been updated`
    })
    
    } catch (err) {
       res.status(500).json({ error: err.message });
    }
}