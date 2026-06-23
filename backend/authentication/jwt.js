const jwt = require("jsonwebtoken");
require("dotenv").config()

class Jwt {
    constructor(secret){
        this.secret = secret
        
    }
     token(sub, username, role = "admin", email, tokenID) {
        const payload = {
            sub, //(User ID)
            username,
            role, // Private claim
            email, // Private claim
        };
        const options = {
            expiresIn: "1h", // Automatically calculates the 'exp' claim (1 hour from now)
            // jwtid: tokenID,
        };

       
        const token = jwt.sign(payload, this.secret, options);

        return token;
    }
     verify(token) {
        try {
            const decoded = jwt.verify(token, this.secret);
            return { isValide: true, result: decoded };
        } catch (error) {
            return { isValide: false, result: "something wrong" };
        }
    }
    
}



const SECRET_KEY = process.env.SECRET_KEY;

module.exports  = new Jwt(SECRET_KEY)

