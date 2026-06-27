const bcrypt = require("bcryptjs");
async function hashFunc(plainPassword) {
    // 1. Generate a salt (higher number = more secure, but slower. 10 is standard)
    const saltRounds = 10;
    // 2. Hash the password
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
    return hashedPassword; // Save this string into your PostgreSQL 'password_hash' column
}

async function compareFun(pwd, hash) {
    const r = await bcrypt.compare(pwd, hash);
    return r;
}

module.exports = { compareFun, hashFunc };
