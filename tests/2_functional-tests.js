const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {
  let testId; // store _id for updating/deleting

  // ======================================
  // 1. Create an issue with every field
  // ======================================
  test('Create an issue with every field', function (done) {
    chai
      .request(server)
      .post('/api/issues/test-project')
      .send({
        issue_title: 'Title 1',
        issue_text: 'Full test',
        created_by: 'Mocha',
        assigned_to: 'Tester',
        status_text: 'In progress',
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Title 1');
        assert.equal(res.body.issue_text, 'Full test');
        assert.equal(res.body.created_by, 'Mocha');
        assert.equal(res.body.assigned_to, 'Tester');
        assert.equal(res.body.status_text, 'In progress');
        assert.property(res.body, '_id');

        testId = res.body._id; // store for later tests
        done();
      });
  });

  // ======================================
  // 2. Create an issue with only required fields
  // ======================================
  test('Create an issue with only required fields', function (done) {
    chai
      .request(server)
      .post('/api/issues/test-project')
      .send({
        issue_title: 'Title 2',
        issue_text: 'Only required',
        created_by: 'Mocha',
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Title 2');
        assert.equal(res.body.issue_text, 'Only required');
        assert.equal(res.body.created_by, 'Mocha');
        assert.equal(res.body.assigned_to, '');
        assert.equal(res.body.status_text, '');
        done();
      });
  });

  // ======================================
  // 3. Create an issue with missing required fields
  // ======================================
  test('Create an issue with missing required fields', function (done) {
    chai
      .request(server)
      .post('/api/issues/test-project')
      .send({
        issue_title: '',
        issue_text: '',
        created_by: '',
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'required field(s) missing');
        done();
      });
  });

  // ======================================
  // 4. View issues on a project
  // ======================================
  test('View issues on a project', function (done) {
    chai
      .request(server)
      .get('/api/issues/test-project')
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        done();
      });
  });

  // ======================================
  // 5. View issues on a project with one filter
  // ======================================
  test('View issues on a project with one filter', function (done) {
    chai
      .request(server)
      .get('/api/issues/test-project?created_by=Mocha')
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach((issue) => {
          assert.equal(issue.created_by, 'Mocha');
        });
        done();
      });
  });

  // ======================================
  // 6. View issues on a project with multiple filters
  // ======================================
  test('View issues on a project with multiple filters', function (done) {
    chai
      .request(server)
      .get('/api/issues/test-project?created_by=Mocha&assigned_to=Tester')
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach((issue) => {
          assert.equal(issue.created_by, 'Mocha');
          assert.equal(issue.assigned_to, 'Tester');
        });
        done();
      });
  });

  // ======================================
  // 7. Update one field on an issue
  // ======================================
  test('Update one field on an issue', function (done) {
    chai
      .request(server)
      .put('/api/issues/test-project')
      .send({
        _id: testId,
        issue_text: 'Updated text',
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully updated');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  // ======================================
  // 8. Update multiple fields on an issue
  // ======================================
  test('Update multiple fields on an issue', function (done) {
    chai
      .request(server)
      .put('/api/issues/test-project')
      .send({
        _id: testId,
        issue_title: 'Updated Title',
        status_text: 'Updated Status',
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully updated');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  // ======================================
  // 9. Update an issue with missing _id
  // ======================================
  test('Update an issue with missing _id', function (done) {
    chai
      .request(server)
      .put('/api/issues/test-project')
      .send({
        issue_title: 'No ID test',
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'missing _id');
        done();
      });
  });

  // ======================================
  // 10. Update an issue with no fields sent
  // ======================================
  test('Update an issue with no fields to update', function (done) {
    chai
      .request(server)
      .put('/api/issues/test-project')
      .send({
        _id: testId,
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'no update field(s) sent');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  // ======================================
  // 11. Update an issue with an invalid _id
  // ======================================
  test('Update an issue with invalid _id', function (done) {
    chai
      .request(server)
      .put('/api/issues/test-project')
      .send({
        _id: 'invalidid12345',
        issue_title: 'Should fail',
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'could not update');
        assert.equal(res.body._id, 'invalidid12345');
        done();
      });
  });

  // ======================================
  // 12. Delete an issue
  // ======================================
  test('Delete an issue', function (done) {
    chai
      .request(server)
      .delete('/api/issues/test-project')
      .send({
        _id: testId,
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully deleted');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  // ======================================
  // 13. Delete an issue with invalid _id
  // ======================================
  test('Delete an issue with invalid _id', function (done) {
    chai
      .request(server)
      .delete('/api/issues/test-project')
      .send({
        _id: 'invalidid12345',
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'could not delete');
        assert.equal(res.body._id, 'invalidid12345');
        done();
      });
  });

  // ======================================
  // 14. Delete an issue with missing _id
  // ======================================
  test('Delete an issue with missing _id', function (done) {
    chai
      .request(server)
      .delete('/api/issues/test-project')
      .send({})
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'missing _id');
        done();
      });
  });
});
