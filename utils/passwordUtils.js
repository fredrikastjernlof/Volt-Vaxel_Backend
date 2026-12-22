const bcrypt = require('bcryptjs');

// Hash password
const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

// Compare entered password with hashed password
const comparePassword = async (enteredPassword, passwordHash) => {
    return await bcrypt.compare(enteredPassword, passwordHash);
};

// Export functions
module.exports = {
    hashPassword,
    comparePassword,
};
