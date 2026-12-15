// Common skill, tool and certification terms that applicant tracking systems match on.
// Basic mode looks for these in job ads. Terms are matched as whole words, case ignored.
// Add terms here to widen what Basic mode recognises.

export const SKILL_TERMS: string[] = [
  // Software and data
  "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", ".NET", "ASP.NET", "Golang", "Rust", "Ruby", "PHP", "Kotlin", "Swift",
  "Objective-C", "Scala", "R", "MATLAB", "Perl", "Bash", "Shell scripting", "PowerShell", "SQL", "NoSQL", "PL/SQL", "T-SQL", "GraphQL", "REST", "REST API",
  "API", "APIs", "Microservices", "HTML", "CSS", "Sass", "React", "React Native", "Angular", "Vue", "Vue.js", "Next.js", "Node.js", "Express",
  "Django", "Flask", "FastAPI", "Spring", "Spring Boot", "Laravel", "Ruby on Rails", "Flutter", "Expo", "Android", "iOS", "jQuery", "Redux",
  "MySQL", "PostgreSQL", "Oracle", "SQL Server", "MongoDB", "Redis", "Elasticsearch", "Cassandra", "DynamoDB", "Firebase", "Snowflake", "BigQuery",
  "AWS", "Azure", "GCP", "Google Cloud", "Docker", "Kubernetes", "Terraform", "Ansible", "Jenkins", "GitHub Actions", "CI/CD", "DevOps", "Linux", "Unix",
  "Git", "GitHub", "GitLab", "Bitbucket", "Jira", "Confluence", "Agile", "Scrum", "Kanban", "Waterfall", "SDLC", "TDD", "Unit testing", "QA",
  "Test automation", "Selenium", "Cypress", "Playwright", "Machine learning", "Deep learning", "AI", "NLP", "Computer vision", "TensorFlow", "PyTorch",
  "scikit-learn", "Pandas", "NumPy", "Spark", "Hadoop", "Kafka", "Airflow", "ETL", "Data warehousing", "Data modeling", "Data analysis", "Data analytics",
  "Data visualization", "Data science", "Big data", "Statistics", "Power BI", "Tableau", "Looker", "Qlik", "Excel", "Advanced Excel", "VBA", "Macros",
  "Pivot tables", "Google Analytics", "Cybersecurity", "Information security", "Network security", "Penetration testing", "SIEM", "Firewalls", "IAM",
  "Networking", "TCP/IP", "DNS", "VPN", "Active Directory", "Windows Server", "VMware", "Virtualization", "ITIL", "Help desk", "Technical support",
  "Troubleshooting", "System administration", "Cloud computing", "SaaS", "UX", "UI", "UI/UX", "User research", "Figma", "Sketch", "Adobe XD",
  "Wireframing", "Prototyping", "Photoshop", "Illustrator", "InDesign", "Premiere Pro", "After Effects", "Canva", "AutoCAD", "SolidWorks", "Revit",
  "CAD", "PLC", "SCADA", "Embedded systems",
  // Business, finance, operations
  "Project management", "Program management", "Product management", "Stakeholder management", "Change management", "Risk management",
  "Vendor management", "Supply chain", "Logistics", "Procurement", "Purchasing", "Inventory management", "Warehouse management", "Operations management",
  "Lean", "Six Sigma", "Lean Six Sigma", "Kaizen", "Process improvement", "Business analysis", "Requirements gathering", "Business development",
  "Strategic planning", "Budgeting", "Forecasting", "Financial analysis", "Financial modeling", "Financial reporting", "Accounting", "Bookkeeping",
  "Accounts payable", "Accounts receivable", "General ledger", "Payroll", "Taxation", "Audit", "Internal audit", "Compliance", "IFRS", "GAAP",
  "Reconciliation", "Cash flow", "SAP", "Oracle ERP", "ERP", "CRM", "Salesforce", "HubSpot", "QuickBooks", "Xero", "Microsoft Office", "MS Office",
  "Microsoft Word", "PowerPoint", "Outlook", "Google Workspace", "Sales", "B2B", "B2C", "Account management", "Key account management",
  "Lead generation", "Cold calling", "Negotiation", "Customer service", "Customer support", "Customer experience", "Client relations",
  "Marketing", "Digital marketing", "Content marketing", "Social media", "Social media marketing", "SEO", "SEM", "PPC", "Google Ads", "Email marketing",
  "Copywriting", "Branding", "Market research", "E-commerce", "Public relations", "Event management", "Merchandising", "Retail",
  "Human resources", "HR", "Recruitment", "Talent acquisition", "Onboarding", "Employee relations", "Performance management", "Training and development",
  "Compensation and benefits", "HRIS", "Labor law", "Administration", "Office administration", "Data entry", "Scheduling", "Calendar management",
  "Record keeping", "Documentation", "Report writing", "Technical writing", "Translation", "Quality assurance", "Quality control", "ISO 9001",
  "Health and safety", "HSE", "OSHA", "Risk assessment", "Facilities management", "Maintenance", "Preventive maintenance", "Manufacturing",
  "Production planning", "Forklift", "Driving license",
  // Healthcare, education, hospitality
  "Patient care", "Nursing", "Clinical", "First aid", "CPR", "BLS", "ACLS", "Medication administration", "Electronic health records", "EHR", "EMR",
  "Phlebotomy", "Pharmacy", "Infection control", "Teaching", "Curriculum development", "Lesson planning", "Classroom management", "Tutoring",
  "Food safety", "HACCP", "Food and beverage", "Hospitality", "Front desk", "Housekeeping", "Cash handling", "POS",
  // Certifications
  "PMP", "PRINCE2", "CAPM", "Certified ScrumMaster", "CSM", "CPA", "ACCA", "CFA", "CIMA", "CISSP", "CISM", "CEH", "CompTIA", "Security+", "Network+",
  "A+", "CCNA", "CCNP", "AWS Certified", "Azure Fundamentals", "ITIL Foundation", "SHRM", "CIPD",
  // Soft skills
  "Communication", "Communication skills", "Leadership", "Teamwork", "Team player", "Problem solving", "Problem-solving", "Critical thinking",
  "Time management", "Attention to detail", "Analytical skills", "Interpersonal skills", "Presentation skills", "Organizational skills",
  "Multitasking", "Adaptability", "Collaboration", "Mentoring", "Coaching", "People management", "Team leadership", "Decision making",
  "Conflict resolution", "Customer focus", "Self-motivated", "Bilingual",
];

// Short terms that are also common words: only matched when written exactly in the ad (case-sensitive).
export const CASE_SENSITIVE_TERMS = new Set(["C", "R", "AI", "QA", "UX", "UI", "HR", "POS", "A+", "IAM", "CAD", "BLS", "CSM", "Lean", "Spring", "Express", "Sales", "Retail"]);
