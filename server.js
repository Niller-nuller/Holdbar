const port = process.env.PORT || 3000;
const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/holdbar";
const {app} = require('./holdbar/app.js');
const {mongoose} = require("./holdbar/app.js");
const cron = require('node-cron');
const { notifyExpiringItems } = require('./holdbar/services/notificationService');

mongoose.connect(uri)
    .then(() => console.log('MongoDB tilsluttet'))
    .catch(err => console.error('MongoDB fejl:', err));

cron.schedule('*/5 * * * *', () => {
   notifyExpiringItems(2).catch(console.error);
}, { timezone: 'Europe/Copenhagen' });

app.listen(port, () => {
   console.log(`Server is running on port ${port}`);
});