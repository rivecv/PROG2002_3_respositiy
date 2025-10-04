const ActivityModel = require('../../../models/Activity');

function mapParams(query) {
  const params = { ...query };
  if (params.createtime && !isNaN(params.createtime)) {
    params.compare_time = parseInt(params.createtime, 10);
    delete params.createtime;
  }
  return params;
}

async function getActivity(req, res) {
  try {
    const params = mapParams(req.query);
    const result = await ActivityModel.search(params);

    // Process the data to format tags and content
    const processedData = result.list.map(activity => {
      const processed = { ...activity };

      // Process tags - split by comma and filter empty values
      if (activity.article_tags) {
        processed.tags = activity.article_tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag.length > 0);
      } else {
        processed.tags = [];
      }

      // Set description from article content
      processed.description = activity.article_content || '';

      // Remove internal fields to keep API clean
      delete processed.article_tags;
      delete processed.article_content;

      return processed;
    });

    return res.json({
      code: 200,
      msg: 'success',
      data: processedData,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
      },
    });
  } catch (err) {
    return res.status(500).json({ code: 500, msg: err.message, data: [] });
  }
}

// Register participant and increase amount
async function register(req, res) {
  try {
    const { activity_id } = req.body || {};
    const id = parseInt(activity_id, 10);
    if (!id || isNaN(id)) {
      return res.status(400).json({ code: 400, msg: 'Invalid activity_id', data: null });
    }

    const updated = await ActivityModel.register(id);
    return res.json({ code: 200, msg: 'success', data: updated });
  } catch (err) {
    return res.status(500).json({ code: 500, msg: err.message, data: null });
  }
}

module.exports = {
  getActivity,
  register,
};