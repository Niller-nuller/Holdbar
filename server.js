const port = process.env.PORT;
const url = process.env.URL;
const {app} = require('./holdbar/app.js');
const {mongoose} = require("./holdbar/app.js");

mongoose.connect(url)
    .then(() => console.log('MongoDB tilsluttet'))
    .catch(err => console.error('MongoDB fejl:', err));


app.listen(port, () => {
   console.log(`Server is running on port ${port}`);
});