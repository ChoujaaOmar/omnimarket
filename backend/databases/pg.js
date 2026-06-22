const { Pool } = require("pg");
require("dotenv").config()
class DatabaseConnection {
    constructor() {
        this.pool = new Pool({
            user: process.env.POSTGRES_USER, // Replace with your Postgres username
            host:  process.env.POSTGRES_HOST, // Hostname where Postgres is running
            database: process.env.POSTGRES_DB, // Name of your database
            password: process.env.POSTGRES_PASSWORD, // Your database password
            port: process.env.POSTGRES_PORT, // Default PostgreSQL port

            // Connection pool management settings
            max: 10, // Max number of active clients inside the pool
            // idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
            // connectionTimeoutMillis: 2000, // Return an error if a connection takes over 2 seconds
        });

        // Event listener to catch unexpected errors on idle clients
        this.pool.on("error", (err) => {
            console.error(
                "Unexpected error on idle PostgreSQL client:",
                err.message,
            );
        });
    }

    // A helper method to run queries and log database performance
    async query(text, params) {
        // const start = Date.now();
        try {
            const res = await this.pool.query(text, params);
            // const duration = Date.now() - start;
            // console.log(`[Query Executed]: ${text} (${duration}ms)`);
            return res;
        } catch (error) {
            console.error("[Database Query Error]:", error.message);
            throw error; // Propagate the error so your Express error handler catches it
        }
    }
}

// Export a single instance of our database connection (Singleton Pattern)
module.exports = new DatabaseConnection();
