const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const Incident = require("./models/Incident");
const Notification = require("./models/Notification");

async function seedDatabase() {
  try {
    console.log("Connecting to MongoDB for seeding...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully!");

    // 1. Create or Update Seed Users with strictly @gmail.com emails
    const usersData = [
      {
        name: "Pranjal Patil",
        username: "student",
        email: "student.sentra@gmail.com",
        password: "student123",
        role: "student",
      },
      {
        name: "Prof. Amit Sharma",
        username: "amit.sharma",
        email: "amit.sharma@gmail.com",
        password: "Amit@123",
        role: "staff",
      },
      {
        name: "Prof. Priya Deshmukh",
        username: "priya.deshmukh",
        email: "priya.deshmukh@gmail.com",
        password: "Priya@123",
        role: "staff",
      },
      {
        name: "Prof. Rahul Patil",
        username: "rahul.patil",
        email: "rahul.patil@gmail.com",
        password: "Rahul@123",
        role: "staff",
      },
      {
        name: "Prof. Sneha Kulkarni",
        username: "sneha.kulkarni",
        email: "sneha.kulkarni@gmail.com",
        password: "Sneha@123",
        role: "staff",
      },
      {
        name: "Prof. Anjali Mehta",
        username: "anjali.mehta",
        email: "anjali.mehta@gmail.com",
        password: "Anjali@123",
        role: "staff",
      },
      {
        name: "Prof. Rohan Shah",
        username: "rohan.shah",
        email: "rohan.shah@gmail.com",
        password: "Rohan@123",
        role: "staff",
      },
      {
        name: "Prof. Neha Joshi",
        username: "neha.joshi",
        email: "neha.joshi@gmail.com",
        password: "Neha@123",
        role: "staff",
      },
      {
        name: "Prof. Karan Singh",
        username: "karan.singh",
        email: "karan.singh@gmail.com",
        password: "Karan@123",
        role: "staff",
      },
      {
        name: "Prof. Pooja More",
        username: "pooja.more",
        email: "pooja.more@gmail.com",
        password: "Pooja@123",
        role: "staff",
      },
      {
        name: "Prof. Sagar Jadhav",
        username: "sagar.jadhav",
        email: "sagar.jadhav@gmail.com",
        password: "Sagar@123",
        role: "staff",
      },
      {
        name: "Chief Security Officer",
        username: "admin",
        email: "admin.sentra@gmail.com",
        password: "admin123",
        role: "admin",
      },
    ];

    const createdUsers = {};

    for (const u of usersData) {
      let existing = await User.findOne({
        $or: [{ email: u.email }, { username: u.username }],
      });

      const hashedPassword = await bcrypt.hash(u.password, 10);

      if (existing) {
        existing.name = u.name;
        existing.email = u.email;
        existing.password = hashedPassword;
        existing.role = u.role;
        await existing.save();
        console.log(`Updated user: ${u.email} (${u.role})`);
        createdUsers[u.role] = existing;
      } else {
        const newUser = await User.create({
          name: u.name,
          username: u.username,
          email: u.email,
          password: hashedPassword,
          role: u.role,
        });
        console.log(`Created new user: ${u.email} (${u.role})`);
        createdUsers[u.role] = newUser;
      }
    }

    const studentUser = createdUsers["student"];
    const adminUser = createdUsers["admin"];

    // 2. Ensure Sample Incidents exist and are linked properly
    const sampleIncidents = [
      {
        referenceId: "SNT-2026-10245",
        title: "Verbal Harassment near Central Library",
        description:
          "A group of students were shouting abusive remarks near the library entrance on Aug 28 around 6:30 PM.",
        category: "Harassment",
        location: "Central Library Entrance, Ground Floor",
        status: "In Review",
        isAnonymous: false,
        reporter: studentUser._id,
        reporterName: studentUser.name,
        assignedTo: "Campus Security Team",
        statusHistory: [
          {
            status: "Pending",
            changedBy: studentUser._id,
            changedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            comment: "Report submitted by student.",
          },
          {
            status: "In Review",
            changedBy: adminUser._id,
            changedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            comment: "Assigned to Campus Security Team for investigation.",
          },
        ],
      },
      {
        referenceId: "SNT-2026-10246",
        title: "Broken Corridor Lighting in Science Block",
        description:
          "The main hallway lights on the 2nd floor are completely dark, posing a serious safety hazard at night.",
        category: "Safety",
        location: "Science Block, 2nd Floor Corridor",
        status: "Pending",
        isAnonymous: false,
        reporter: studentUser._id,
        reporterName: studentUser.name,
        assignedTo: "Not Assigned",
        statusHistory: [
          {
            status: "Pending",
            changedBy: studentUser._id,
            changedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
            comment: "Report submitted.",
          },
        ],
      },
      {
        referenceId: "SNT-2026-10247",
        title: "Vandalism and Equipment Damage in Sports Complex",
        description:
          "Lockers were forcefully opened and damaged in the gymnasium locker room.",
        category: "Theft",
        location: "Sports Complex, Boys Locker Room",
        status: "Resolved",
        isAnonymous: true,
        reporter: studentUser._id,
        reporterName: "Anonymous Reporter",
        assignedTo: "Dean of Student Welfare",
        outcome: {
          summary:
            "CCTV footage was reviewed. The responsible individuals were identified, repair costs recovered, and official disciplinary letters issued.",
          actionTaken: "Full restitution and 1-month campus facility suspension.",
          resolvedBy: adminUser._id,
          resolvedAt: new Date(),
        },
        statusHistory: [
          {
            status: "Pending",
            changedBy: studentUser._id,
            changedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
            comment: "Anonymous report submitted.",
          },
          {
            status: "In Review",
            changedBy: adminUser._id,
            changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            comment: "Assigned to Dean of Student Welfare.",
          },
          {
            status: "Resolved",
            changedBy: adminUser._id,
            changedAt: new Date(),
            comment: "Case resolved with restitution.",
          },
        ],
      },
    ];

    for (const inc of sampleIncidents) {
      await Incident.findOneAndUpdate({ referenceId: inc.referenceId }, inc, {
        upsert: true,
        returnDocument: "after",
      });
    }

    console.log("=========================================");
    console.log("ACCOUNTS CONFIGURED WITH @GMAIL.COM!");
    console.log("=========================================");
    console.log("1. STUDENT ACCOUNT:");
    console.log("   Email/Username: student.sentra@gmail.com  (or 'student')");
    console.log("   Password:       student123");
    console.log("-----------------------------------------");
    console.log("2. STAFF ACCOUNT:");
    console.log("   Email/Username: staff.sentra@gmail.com    (or 'staff')");
    console.log("   Password:       staff123");
    console.log("-----------------------------------------");
    console.log("3. ADMINISTRATOR ACCOUNT:");
    console.log("   Email/Username: admin.sentra@gmail.com    (or 'admin')");
    console.log("   Password:       admin123");
    console.log("=========================================");

    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
}

seedDatabase();
