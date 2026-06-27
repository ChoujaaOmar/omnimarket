const bcrypt = require("bcryptjs");
module.exports = async function hashFunc(plainPassword) {
    // 1. Generate a salt (higher number = more secure, but slower. 10 is standard)
    const saltRounds = 10;
    // 2. Hash the password
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

    console.log("Original:", plainPassword);
    console.log("Hashed to save in DB:", hashedPassword);

    return hashedPassword; // Save this string into your PostgreSQL 'password_hash' column
};
