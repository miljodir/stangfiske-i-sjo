'use strict';

const numberFormat = new Intl.NumberFormat('nb-NO');
const weightFormat = new Intl.NumberFormat('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' });
const shortDateFormat = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'short' });

const formatNumber = (n) => numberFormat.format(n);
const formatKg = (kg) => `${weightFormat.format(kg)} kg`;
const lengthFormat = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 1 });
const formatCm = (cm) => `${lengthFormat.format(cm)} cm`;
const formatDate = (iso) => dateFormat.format(new Date(`${iso}T12:00:00`));
const formatShortDate = (iso) => shortDateFormat.format(new Date(`${iso}T12:00:00`));
const parseDecimal = (value) => Number(String(value).trim().replace(',', '.'));

module.exports = { formatNumber, formatKg, formatCm, formatDate, formatShortDate, parseDecimal };
