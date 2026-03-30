import { analyzeCode } from '../services/aiService.js';

export const analyzeCodeSnippet = async (req, res, next) => {
  try {
    const { code, errorMessage, language } = req.body;

    if (!code || typeof code !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid code to analyze.',
      });
    }

    const analysisResult = await analyzeCode(code, errorMessage, language);

    res.status(200).json({
      success: true,
      data: analysisResult,
    });
  } catch (error) {
    // Pass to error middleware
    next(error);
  }
};
