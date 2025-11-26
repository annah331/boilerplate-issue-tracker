'use strict';

const mongoose = require('mongoose');

// Schema (FCC format)
const issueSchema = new mongoose.Schema({
  issue_title: { type: String, required: true },
  issue_text: { type: String, required: true },
  created_by: { type: String, required: true },
  assigned_to: { type: String, default: '' },
  status_text: { type: String, default: '' },
  created_on: Date,
  updated_on: Date,
  open: Boolean,
});

const Issue = mongoose.model('Issue', issueSchema);

module.exports = function (app) {
  app
    .route('/api/issues/:project')

    // ======================
    //          GET
    // ======================
    .get(async function (req, res) {
      let project = req.params.project;
      let filters = req.query;

      try {
        const issues = await Issue.find({
          ...filters,
          project,
        });
        res.json(issues);
      } catch (err) {
        res.json([]);
      }
    })

    // =======================
    //          POST
    // =======================
    .post(async function (req, res) {
      let project = req.params.project;
      let { issue_title, issue_text, created_by, assigned_to, status_text } =
        req.body;

      // Missing required fields
      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      try {
        let newIssue = new Issue({
          issue_title,
          issue_text,
          created_by,
          assigned_to: assigned_to || '',
          status_text: status_text || '',
          created_on: new Date(),
          updated_on: new Date(),
          open: true,
          project,
        });

        const saved = await newIssue.save();
        res.json(saved);
      } catch (error) {
        res.json({ error: 'could not create issue' });
      }
    })

    // ======================
    //           PUT
    // ======================
    .put(async function (req, res) {
      let project = req.params.project;
      let { _id, ...fields } = req.body;

      // Missing ID
      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      // Remove empty fields
      let updates = {};
      Object.keys(fields).forEach((key) => {
        if (fields[key] !== '' && fields[key] !== undefined) {
          updates[key] = fields[key];
        }
      });

      // No fields to update
      if (Object.keys(updates).length === 0) {
        return res.json({ error: 'no update field(s) sent', _id });
      }

      // Convert open field
      if (updates.open !== undefined) {
        updates.open = updates.open === 'false' ? false : true;
      }

      updates.updated_on = new Date();

      try {
        const updated = await Issue.findByIdAndUpdate(_id, updates, {
          new: true,
        });

        if (!updated) {
          return res.json({ error: 'could not update', _id });
        }

        res.json({ result: 'successfully updated', _id });
      } catch (err) {
        res.json({ error: 'could not update', _id });
      }
    })

    // ======================
    //          DELETE
    // ======================
    .delete(async function (req, res) {
      let { _id } = req.body;

      // Missing ID
      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      try {
        const deleted = await Issue.findByIdAndDelete(_id);

        if (!deleted) {
          return res.json({ error: 'could not delete', _id });
        }

        res.json({ result: 'successfully deleted', _id });
      } catch (err) {
        res.json({ error: 'could not delete', _id });
      }
    });
};
