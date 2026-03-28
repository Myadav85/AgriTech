const axios = require('axios');

const checkAgriculturalContent = async (videoUrl, title, description) => {
  if (!process.env.OPENROUTER_API_KEY) {
    console.warn('⚠️ OPENROUTER_API_KEY missing. Bypassing AI moderation.');
    return { isAgriculture: true, reason: 'Key not configured' };
  }

  // Cloudinary allows extracting frames by changing the extension to .jpg and 
  // using start_offset percentages (e.g., 10p = 10% of the way through the video).
  const baseUrl = videoUrl.replace(/\.[^/.]+$/, ".jpg"); 
  const frame1 = baseUrl.replace('/upload/', '/upload/so_10p/');
  const frame2 = baseUrl.replace('/upload/', '/upload/so_50p/');
  const frame3 = baseUrl.replace('/upload/', '/upload/so_90p/');

  const systemPrompt = `You are a strict automated AgriTech Platform Moderator. 
Your job is to analyze these 3 frames from a video, the video Title, and its Description. 

TASK: Determine if this video contains legitimate agricultural, farming, crops, fertilizer, farm machinery, or rural advisory content.
RULE: Reject any video heavily focused on generic entertainment, dancing, indoor gaming, movies, or irrelevant content EVEN IF it happens to be shot outdoors or in a field. We only want educational or relevant farming content.

Title: "${title}"
Description: "${description || 'None provided'}"

Respond STRICTLY in JSON format with exactly two fields without markdown blocks:
{
  "isAgriculture": boolean,
  "reason": "Short 1-sentence explanation to show the user why it was accepted or rejected."
}`;

  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-4o-mini', // Extremely fast and cheap vision model
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: systemPrompt },
              { type: 'image_url', image_url: { url: frame1 } },
              { type: 'image_url', image_url: { url: frame2 } },
              { type: 'image_url', image_url: { url: frame3 } }
            ]
          }
        ],
        response_format: { type: 'json_object' }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 25000 // Give AI 25s to analyze the frames
      }
    );

    let resultText = response.data.choices[0].message.content;
    const result = JSON.parse(resultText);
    return result;
  } catch (error) {
    console.error('❌ AI Moderation Error:', error.response?.data || error.message);
    // Silent fail-safe: If AI is down, we allow upload rather than breaking the application.
    return { isAgriculture: true, reason: 'AI Mod Error Bypassed' };
  }
};

module.exports = { checkAgriculturalContent };
