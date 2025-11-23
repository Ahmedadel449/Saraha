
import mongoose, { connect } from "mongoose";

const stablishDataBaseConnection = async()=> {
  try {
    const uri = process.env.DB_URI
    
    const result =  await mongoose.connect(uri,{
      serverSelectionTimeoutMS : 10000, // if server is down its wait 3s try to connect then throw error
    })
    console.log(result.models);
    console.log("connect to data base 👌 " );
    
  } catch (error) { 
    console.log("❌ fail to connect to data base ❌ " ,error);
    
  }
}
export default stablishDataBaseConnection ;