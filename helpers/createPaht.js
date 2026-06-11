const path = require('path')

const createPath = (...arg) => path.join(__dirname , ".." , arg.join('/'))

module.exports.createPath = createPath