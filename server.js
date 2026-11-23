const port = process.env.PORT || 3000;
const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/holdbar";
const {app} = require('./holdbar/app.js');
const {mongoose} = require("./holdbar/app.js");

mongoose.connect(uri)
    .then(() => console.log('MongoDB tilsluttet'))
    .catch(err => console.error('MongoDB fejl:', err));


app.listen(port, () => {
   console.log(`Server is running on port ${port}`);
});