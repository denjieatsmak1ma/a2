const path = require('node:path');
const express = require('express');

const student = require('./config/student');
const logger = require('./middlewares/logger');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');
const pagesRoutes = require('./routes/pages.routes');
const eventsRoutes = require('./routes/events.routes');
const apiRoutes = require('./routes/api.routes');
const calculatorRoutes = require('./routes/calculator.routes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.student = student;

app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(logger);

app.use('/', pagesRoutes);
app.use('/events', eventsRoutes);
app.use('/api', apiRoutes);
app.use('/calculator', calculatorRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
