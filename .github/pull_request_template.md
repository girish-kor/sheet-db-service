name: Pull Request
description: Submit a pull request
body:
  - type: markdown
    attributes:
      value: "## Pull Request"
  - type: textarea
    id: description
    attributes:
      label: "Description"
      description: "What changes does this PR make?"
      placeholder: "Describe your changes..."
    validations:
      required: true
  - type: textarea
    id: related
    attributes:
      label: "Related Issues"
      description: "Link to related issues (e.g., Closes #123)"
      placeholder: "Closes #"
  - type: checkboxes
    id: testing
    attributes:
      label: "Testing"
      options:
        - label: "I have tested these changes locally"
          required: true
        - label: "All tests pass: `npm test`"
          required: true
        - label: "Linting passes: `npm run lint`"
          required: true
  - type: checkboxes
    id: checklist
    attributes:
      label: "Checklist"
      options:
        - label: "README.md is updated if needed"
        - label: "Code follows project style guidelines"
        - label: "No new console.log or debug statements"
        - label: "Secrets or credentials are not committed"
  - type: textarea
    id: notes
    attributes:
      label: "Additional Notes"
      description: "Any additional context or notes"
