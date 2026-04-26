import { z } from "zod";

export function registerTools(server, jira) {

  // 1. Get Issue
  server.tool(
    "jira_get_issue",
    "Fetch a Jira issue by its key (e.g. PROJ-123) with all fields",
    { issue_key: z.string().describe("Jira issue key, e.g. PROJ-123") },
    async ({ issue_key }) => {
      const issue = await jira.getIssue(issue_key);
      return {
        content: [{ type: "text", text: JSON.stringify(issue, null, 2) }],
      };
    }
  );

  // 2. Search Issues via JQL
  server.tool(
    "jira_search_issues",
    "Search Jira issues using JQL query",
    {
      jql: z.string().describe('JQL query, e.g. project = PROJ AND status = "In Progress"'),
      max_results: z.number().optional().default(50).describe("Max number of results (default 50)"),
    },
    async ({ jql, max_results }) => {
      const result = await jira.searchIssues(jql, max_results);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // 3. Create Issue
  server.tool(
    "jira_create_issue",
    "Create a new Jira issue",
    {
      project_key: z.string().describe("Project key, e.g. PROJ"),
      summary: z.string().describe("Issue summary/title"),
      issue_type: z.string().describe("Issue type, e.g. Bug, Story, Task"),
      description: z.string().optional().describe("Issue description (plain text)"),
      priority: z.string().optional().describe("Priority: Highest, High, Medium, Low, Lowest"),
      assignee_account_id: z.string().optional().describe("Assignee Atlassian account ID"),
      labels: z.array(z.string()).optional().describe("List of labels"),
    },
    async ({ project_key, summary, issue_type, description, priority, assignee_account_id, labels }) => {
      const fields = {
        project: { key: project_key },
        summary,
        issuetype: { name: issue_type },
      };
      if (description) {
        fields.description = {
          type: "doc",
          version: 1,
          content: [{ type: "paragraph", content: [{ type: "text", text: description }] }],
        };
      }
      if (priority) fields.priority = { name: priority };
      if (assignee_account_id) fields.assignee = { accountId: assignee_account_id };
      if (labels) fields.labels = labels;

      const result = await jira.createIssue(fields);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // 4. Update Issue
  server.tool(
    "jira_update_issue",
    "Update fields on an existing Jira issue",
    {
      issue_key: z.string().describe("Jira issue key, e.g. PROJ-123"),
      summary: z.string().optional().describe("New summary/title"),
      description: z.string().optional().describe("New description (plain text)"),
      priority: z.string().optional().describe("New priority"),
      assignee_account_id: z.string().optional().describe("New assignee account ID"),
      labels: z.array(z.string()).optional().describe("New labels (replaces existing)"),
    },
    async ({ issue_key, summary, description, priority, assignee_account_id, labels }) => {
      const fields = {};
      if (summary) fields.summary = summary;
      if (description) {
        fields.description = {
          type: "doc",
          version: 1,
          content: [{ type: "paragraph", content: [{ type: "text", text: description }] }],
        };
      }
      if (priority) fields.priority = { name: priority };
      if (assignee_account_id) fields.assignee = { accountId: assignee_account_id };
      if (labels) fields.labels = labels;

      const result = await jira.updateIssue(issue_key, fields);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // 5. Transition Issue
  server.tool(
    "jira_transition_issue",
    "Move a Jira issue to a new workflow status using a transition ID",
    {
      issue_key: z.string().describe("Jira issue key, e.g. PROJ-123"),
      transition_id: z.string().describe("Transition ID (use jira_get_transitions to find IDs)"),
    },
    async ({ issue_key, transition_id }) => {
      const result = await jira.transitionIssue(issue_key, transition_id);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // 6. Get Transitions
  server.tool(
    "jira_get_transitions",
    "Get all available workflow transitions for a Jira issue",
    { issue_key: z.string().describe("Jira issue key, e.g. PROJ-123") },
    async ({ issue_key }) => {
      const result = await jira.getTransitions(issue_key);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // 7. Add Comment
  server.tool(
    "jira_add_comment",
    "Add a comment to a Jira issue",
    {
      issue_key: z.string().describe("Jira issue key, e.g. PROJ-123"),
      body: z.string().describe("Comment text content"),
    },
    async ({ issue_key, body }) => {
      const result = await jira.addComment(issue_key, body);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // 8. Get Projects
  server.tool(
    "jira_get_projects",
    "List all accessible Jira projects",
    {
      max_results: z.number().optional().default(50).describe("Max number of projects to return"),
    },
    async ({ max_results }) => {
      const result = await jira.getProjects(max_results);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // 9. Assign Issue
  server.tool(
    "jira_assign_issue",
    "Assign or unassign a Jira issue to a user",
    {
      issue_key: z.string().describe("Jira issue key, e.g. PROJ-123"),
      account_id: z.string().optional().describe("Atlassian account ID of the assignee. Omit to unassign."),
    },
    async ({ issue_key, account_id }) => {
      const result = await jira.assignIssue(issue_key, account_id);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  // 10. Get Issue Types for Project
  server.tool(
    "jira_get_issue_types",
    "Get available issue types and required fields for a Jira project",
    { project_key: z.string().describe("Project key, e.g. PROJ") },
    async ({ project_key }) => {
      const result = await jira.getIssueTypesForProject(project_key);
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      };
    }
  );
}
