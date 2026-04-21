let usuarios = [];
let urls = [];
let urlIdCounter = 1;

module.exports = {
  usuarios,
  urls,
  get urlIdCounter() {
    return urlIdCounter;
  },
  incrementId() {
    urlIdCounter++;
  },
};
