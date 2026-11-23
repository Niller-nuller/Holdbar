const mongoose = require('./holdbar/app');

const url = process.env.MONGO_URI || 'mongodb://host.docker.internal:27017/starwars';

mongoose.connect(url)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Connection error:', err));

const app = require('./holdbar/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});