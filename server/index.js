const express = require('express');
const cors = require('cors');
const parseRoute = require('./api/parse');

require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/parse', parseRoute);

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});