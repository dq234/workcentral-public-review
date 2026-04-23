const AWS = require('aws-sdk');

AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION
});

const rekognition = new AWS.Rekognition();

rekognition.listCollections({}, (err, data) => {
    if (err) {
        console.log('❌ AWS Rekognition test failed:', err.message);
        process.exit(1);
    } else {
        console.log('✅ AWS Rekognition connection successful');
        console.log('📋 Available collections:', data.CollectionIds.length);
    }
});
