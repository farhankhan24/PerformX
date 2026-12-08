require("dotenv").config();
const app = require("./src/app");

const port = process.env.PORT;

const startServer = async() => {
    try{
        app.listen(port , () => {
            console.log(`Server running on port ${port}`);
        })
    }catch(error){
        console.error("Server start up error:",error.message);
        process.exit(1);
    }
}

startServer();