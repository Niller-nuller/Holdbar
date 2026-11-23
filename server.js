const port = process.env.PORT;
const {app} = require('./holdbar/app.js');
const {mongoose} = require("./holdbar/app.js");

mongoose.connect('mongodb://127.0.0.1:27017/holdbar')
    .then(() => console.log('MongoDB tilsluttet'))
    .catch(err => console.error('MongoDB fejl:', err));


app.listen(port, () => {
   console.log(`Server is running on port ${port}`);
});