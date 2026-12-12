const mongoose = require('mongoose');

async function updateImages() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce');
  const products = mongoose.connection.db.collection('products');

  await products.updateOne(
    { name: 'Silver Cufflinks' },
    { $set: { image: '/silver-cufflinks.jpg' } }
  );

  await products.updateOne(
    { name: 'Gold Plated Necklace' },
    { $set: { image: '/gold-necklace.jpg' } }
  );

  console.log('Updated Silver Cufflinks and Gold Plated Necklace images');
  await mongoose.disconnect();
}

updateImages().catch((error) => {
  console.error(error);
  process.exit(1);
});
