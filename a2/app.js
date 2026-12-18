const path = require('path');
const express = require('express');

const config = require('./config');
const { GENRES, STATUSES } = require('./models/items.schema');
const logger = require('./middlewares/logger');
const flash = require('./middlewares/flash');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const pagesRoutes = require('./routes/pages.routes');
const itemsRoutes = require('./routes/items.routes');
const apiRoutes = require('./routes/api.routes');
const calculatorRoutes = require('./routes/calculator.routes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.student = config.student;
app.locals.genres = GENRES;
app.locals.statuses = STATUSES;

// 1. parsers and static
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
// 2. logger
app.use(logger);
app.use(flash);
// 3. routes
app.use('/', pagesRoutes);
app.use('/books', itemsRoutes);
app.use('/api', apiRoutes);
app.use('/calculator', calculatorRoutes);
// 4. not found, then 5. error handler (always last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
