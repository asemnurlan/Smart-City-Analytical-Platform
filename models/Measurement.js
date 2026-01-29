const mongoose=require('mongoose');
const schema=new mongoose.Schema({
    timestamp:{type:Date,required:true},
    field1:{type:Number,required:true}, //vozdyh
    field2:{type:Number,required:true}, //shym
    field3:{type:Number,required:true}, //probki
});
module.exports=mongoose.model('Measurement',schema);
