require('dotenv').config();
const express=require("express");
const mongoose=require("mongoose");
const cors=require("cors");
const bodyParser=require("body-parser");
const path=require('path');

const Measurement=require("./models/Measurement");
const app=express();
const PORT=process.env.PORT ||3000;

app.use(bodyParser.urlencoded({extended:true}));
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(process.env.MONGODB_URI)
  .then(()=>console.log('connected to mongo db'))
  .catch(err=>console.log('error in db',err));

app.get("/",(req,res)=>{
    res.sendFile(path.join(__dirname,'views','index.html'));
});

app.get('/api/measurements',async (req,res)=>{
    try{
        const {field,start_date,end_date}=req.query;
        const validFields = ['field1', 'field2', 'field3'];
        if (!field || !validFields.includes(field)){
            return res.status(400).json({error:"invalid field data "});
        }
        let query={};
        if (start_date || end_date ){
            query.timestamp={};
            if (start_date){
                query.timestamp.$gte=new Date(start_date);
            }
            if (end_date){
                query.timestamp.$lte=new Date(end_date);
            }
            if ((start_date&&isNaN(query.timestamp.$gte))||(end_date&&isNaN(query.timestamp.$lte))){
                return res.status(400).json({error:"incorrect date format"});
            }
        }
        const data=await Measurement.find(query)
            .select(`timestamp ${field}`)
            .sort({timestamp:1})
            .limit(500);
        res.json(data);
    }
    catch(err){
        res.status(500).json({error: "error server",details: err.message });
    }
});

app.get('/api/measurements/metrics', async (req, res) => {
    try {
        const { field, start_date, end_date } = req.query;
        let pipeline = []; 

        if (!['field1', 'field2', 'field3'].includes(field)) {
            return res.status(400).json({ error: "Invalid field" });
        }

        if (start_date || end_date) {
            let dateFilter = {};
            if (start_date) dateFilter.$gte = new Date(start_date);
            if (end_date) dateFilter.$lte = new Date(end_date);
            pipeline.push({ $match: { timestamp: dateFilter } });
        }

        pipeline.push({
            $group: {
                _id: null,
                avgValue: { $avg: `$${field}` },
                minValue: { $min: `$${field}` },
                maxValue: { $max: `$${field}` },
                stdDevValue: { $stdDevPop: `$${field}` }
            }
        });

        const stats = await Measurement.aggregate(pipeline);

        if (!stats || stats.length === 0) {
            return res.json({
                field,
                metrics: { average: "0", min: "0", max: "0", stdDev: "0" }
            });
        }

        const result = stats[0];
        res.json({
            field,
            metrics: {
                average: (result.avgValue || 0).toFixed(2),
                min: result.minValue || 0,
                max: result.maxValue || 0,
                stdDev: (result.stdDevValue || 0).toFixed(2)
            }
        });
    } catch (err) {
        console.error("error in metrics:", err);
        res.status(500).json({ error: "Server Error", message: err.message });
    }
});



app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

