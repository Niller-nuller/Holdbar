const port = process.env.PORT;
const app = require('./holdbar/app.js');

app.listen(port, () => {
   console.log(`Server is running on port ${port}`);
});