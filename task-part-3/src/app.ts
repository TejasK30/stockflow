import express from "express"
import cors from "cors"
import alertRoutes from "./routes/alert.route"

const app = express()
const PORT = 5000
app.use(express.json())
app.use(cors())

app.use("/api", alertRoutes)

app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`)
})
