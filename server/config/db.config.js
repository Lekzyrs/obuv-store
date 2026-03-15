module.exports = {
  url: process.env.MONGODB_URI || "mongodb://localhost:27017/obuv_store",
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  },
};
