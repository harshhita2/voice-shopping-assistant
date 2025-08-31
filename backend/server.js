import express from 'express'
import cors from 'cors'
import { router as listRouter } from './routes/list.js'
import { router as parseRouter } from './routes/parse.js'
import { router as miscRouter } from './routes/misc.js'

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api', listRouter)
app.use('/api', parseRouter)
app.use('/api', miscRouter)

const PORT = process.env.PORT || 8787
app.listen(PORT, () => console.log('API listening on', PORT))
