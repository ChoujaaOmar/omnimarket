import axios from "axios";

const DOMAIN = "http://localhost:3000";

class Api {
    constructor(domain = DOMAIN) {
        // Create an axios instance with global defaults for this class
        this.client = axios.create({
            baseURL: domain,
            withCredentials: true, // <-- CRITICAL: This forces all requests to handle cookies!
        });
    }

    async get(endpoint, config = {}) {
        try {
            // Note: axios.get takes (url, config), it does not take a body argument
            const { data } = await this.client.get(endpoint, config);
            return data;
        } catch (error) {
            console.error("Error fetching data:", error);
            throw error;
        }
    }

    async post(endpoint, body = {}, config = {}) {
        try {
            // axios.post takes (url, body, config)
            const { data } = await this.client.post(endpoint, body, config);
            console.log("Post success data:", data);
            return data;
        } catch (error) {
            console.error("Error posting data:", error);
            throw error;
        }
    }
}

// Export the instantiated instance
export default new Api(DOMAIN);
