const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const app = express();

async function getRecords() {
  try {
    const data = await fs.readFile(path.join(__dirname, 'database.json'), 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

// 1. DEBUG ROUTE: Let's look inside the raw data of the first meeting
app.get('/api/debug', async (req, res) => {
  const data = await getRecords();
  if (data.length === 0) {
    return res.json({ error: "database.json is empty. Run node ingest.js first." });
  }
  
  // Send back just the meetingId and raw files of the first record to inspect keys
  res.json({
    meetingId: data[0].meetingId,
    hasTranscript: !!data[0].transcript,
    transcriptType: typeof data[0].transcript,
    isArray: Array.isArray(data[0].transcript),
    rawTranscriptSnippet: data[0].transcript ? JSON.stringify(data[0].transcript).substring(0, 500) : null
  });
});

// Global Aggregate Statistics Dashboard
app.get('/api/analytics/global', async (req, res) => {
  const data = await getRecords();
  const totalMeetings = data.length;
  
  if (totalMeetings === 0) {
    return res.json({ message: "No data found. Run node ingest.js first." });
  }

  const totalProcessedWords = data.reduce((acc, curr) => acc + (curr.analytics?.totalWords || 0), 0);
  const averageDensity = (data.reduce((acc, curr) => acc + (curr.analytics?.eventDensityPerMin || 0), 0) / totalMeetings).toFixed(2);
  
  res.json({
    success: true,
    metrics: {
      totalMeetingsProcessed: totalMeetings,
      totalTextTokensIngested: totalProcessedWords,
      averageEventDensityAcrossDataset: parseFloat(averageDensity)
    }
  });
});

app.listen(3000, () => console.log('Analytics Engine online on port 3000'));