import axios from "axios";

export class JiraClient {
  constructor() {
    const { JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN } = process.env;

    if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN) {
      throw new Error(
        "Missing required env vars: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN"
      );
    }

    this.client = axios.create({
      baseURL: `${JIRA_BASE_URL.replace(/\/$/, "")}/rest/api/3`,
      auth: {
        username: JIRA_EMAIL,
        password: JIRA_API_TOKEN,
      },
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
  }

  async getIssue(issueKey) {
    const res = await this.client.get(`/issue/${issueKey}`);
    return res.data;
  }

  async searchIssues(jql, maxResults = 50, fields = ["summary", "status", "assignee", "priority", "issuetype", "created", "updated"]) {
    const res = await this.client.post("/search", { jql, maxResults, fields });
    return res.data;
  }

  async createIssue(fields) {
    const res = await this.client.post("/issue", { fields });
    return res.data;
  }

  async updateIssue(issueKey, fields) {
    await this.client.put(`/issue/${issueKey}`, { fields });
    return { success: true, issueKey };
  }

  async transitionIssue(issueKey, transitionId) {
    await this.client.post(`/issue/${issueKey}/transitions`, {
      transition: { id: transitionId },
    });
    return { success: true, issueKey };
  }

  async getTransitions(issueKey) {
    const res = await this.client.get(`/issue/${issueKey}/transitions`);
    return res.data;
  }

  async addComment(issueKey, body) {
    const res = await this.client.post(`/issue/${issueKey}/comment`, {
      body: {
        type: "doc",
        version: 1,
        content: [{ type: "paragraph", content: [{ type: "text", text: body }] }],
      },
    });
    return res.data;
  }

  async getProjects(maxResults = 50) {
    const res = await this.client.get("/project/search", {
      params: { maxResults },
    });
    return res.data;
  }

  async assignIssue(issueKey, accountId) {
    await this.client.put(`/issue/${issueKey}/assignee`, {
      accountId: accountId || null,
    });
    return { success: true, issueKey };
  }

  async getIssueTypesForProject(projectKey) {
    const res = await this.client.get(`/issue/createmeta`, {
      params: { projectKeys: projectKey, expand: "projects.issuetypes.fields" },
    });
    return res.data;
  }
}
