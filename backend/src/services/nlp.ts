import { pipeline, env } from '@xenova/transformers';

// Configure transformers.js to use local models
env.allowLocalModels = false;
env.useBrowserCache = false;

class NLPService {
  private nerPipeline: any = null;
  private classificationPipeline: any = null;
  private initialized = false;

  async initialize() {
    if (this.initialized) return;

    try {
      console.log('🤖 Initializing NLP models...');

      // Named Entity Recognition for identifying people and organizations
      this.nerPipeline = await pipeline(
        'token-classification',
        'Xenova/bert-base-NER'
      );

      // Text classification for categorizing abuse types
      this.classificationPipeline = await pipeline(
        'sentiment-analysis',
        'Xenova/distilbert-base-uncased-finetuned-sst-2-english'
      );

      this.initialized = true;
      console.log('✅ NLP models initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize NLP models:', error);
      throw error;
    }
  }

  async analyzeEmail(emailContent: string) {
    await this.initialize();

    try {
      // Extract named entities (people, organizations)
      const entities = await this.nerPipeline(emailContent);

      // Process entities to identify government departments and agents
      const processedEntities = this.processEntities(entities);

      // Identify government-related content
      const governmentEntities = this.identifyGovernmentEntities(processedEntities, emailContent);

      return {
        entities: processedEntities,
        governmentDepartments: governmentEntities.departments,
        identifiedAgents: governmentEntities.agents,
        emailContent: emailContent
      };
    } catch (error) {
      console.error('Error analyzing email:', error);
      throw error;
    }
  }

  private processEntities(rawEntities: any[]): ProcessedEntity[] {
    const entities: ProcessedEntity[] = [];
    let currentEntity: ProcessedEntity | null = null;

    for (const entity of rawEntities) {
      if (entity.entity.startsWith('B-')) {
        // Beginning of new entity
        if (currentEntity) {
          entities.push(currentEntity);
        }
        currentEntity = {
          text: entity.word.replace('##', ''),
          type: entity.entity.substring(2),
          score: entity.score
        };
      } else if (entity.entity.startsWith('I-') && currentEntity) {
        // Inside entity - append to current
        currentEntity.text += entity.word.replace('##', '');
        currentEntity.score = Math.max(currentEntity.score, entity.score);
      }
    }

    if (currentEntity) {
      entities.push(currentEntity);
    }

    return entities;
  }

  private identifyGovernmentEntities(entities: ProcessedEntity[], emailContent: string) {
    // New Zealand government departments and agencies
    const nzGovDepartments = [
      'New Zealand Police', 'NZ Police', 'Police',
      'Department of Corrections', 'Corrections',
      'Ministry of Justice', 'MOJ',
      'Ministry of Social Development', 'MSD', 'WINZ', 'Work and Income',
      'Oranga Tamariki', 'Ministry for Children',
      'Ministry of Health', 'MOH',
      'Accident Compensation Corporation', 'ACC',
      'Ministry of Education',
      'Housing New Zealand', 'Kainga Ora',
      'Inland Revenue', 'IRD',
      'Ministry for Primary Industries', 'MPI',
      'Ministry of Business, Innovation and Employment', 'MBIE',
      'Department of Internal Affairs', 'DIA',
      'New Zealand Customs Service', 'Customs',
      'Immigration New Zealand', 'INZ',
      'Te Puni Kokiri', 'Ministry of Maori Development',
      'Ministry for Women',
      'Ministry for Pacific Peoples',
      'Ministry for Ethnic Communities',
      'Ministry for the Environment',
      'Ministry of Transport',
      'Ministry of Defence',
      'New Zealand Defence Force', 'NZDF',
      'Government Communications Security Bureau', 'GCSB',
      'New Zealand Security Intelligence Service', 'NZSIS',
      'Serious Fraud Office', 'SFO',
      'Crown Law',
      'Parliamentary Service',
      'Ombudsman',
      'Privacy Commissioner',
      'Human Rights Commission',
      'Health and Disability Commissioner',
      'Children\'s Commissioner',
      'Independent Police Conduct Authority', 'IPCA'
    ];

    const departments: GovernmentDepartment[] = [];
    const agents: IdentifiedAgent[] = [];

    // Identify departments mentioned in email
    const emailLower = emailContent.toLowerCase();
    const uniqueDepartments = new Set<string>();

    for (const dept of nzGovDepartments) {
      if (emailLower.includes(dept.toLowerCase())) {
        if (!uniqueDepartments.has(dept)) {
          departments.push({
            name: dept,
            confidence: 0.95,
            context: this.extractContext(emailContent, dept)
          });
          uniqueDepartments.add(dept);
        }
      }
    }

    // Identify people mentioned (potential agents)
    const peopleEntities = entities.filter(e => e.type === 'PER' || e.type === 'PERSON');

    for (const person of peopleEntities) {
      // Extract context around the person's name
      const context = this.extractContext(emailContent, person.text);

      // Try to identify which department they belong to
      const department = this.identifyPersonDepartment(context, departments);

      agents.push({
        name: person.text,
        department: department || 'Unknown',
        confidence: person.score,
        context: context
      });
    }

    return { departments, agents };
  }

  private extractContext(text: string, keyword: string, windowSize: number = 150): string {
    const index = text.toLowerCase().indexOf(keyword.toLowerCase());
    if (index === -1) return '';

    const start = Math.max(0, index - windowSize);
    const end = Math.min(text.length, index + keyword.length + windowSize);

    return text.substring(start, end).trim();
  }

  private identifyPersonDepartment(context: string, departments: GovernmentDepartment[]): string | null {
    const contextLower = context.toLowerCase();

    for (const dept of departments) {
      if (contextLower.includes(dept.name.toLowerCase())) {
        return dept.name;
      }
    }

    return null;
  }

  async analyzeBatch(emails: EmailContent[]): Promise<BatchAnalysisResult> {
    await this.initialize();

    const results: EmailAnalysisResult[] = [];
    const allDepartments = new Map<string, DepartmentSummary>();
    const allAgents = new Map<string, AgentSummary>();

    for (const email of emails) {
      try {
        const analysis = await this.analyzeEmail(email.content);

        results.push({
          emailId: email.id,
          subject: email.subject,
          date: email.date,
          analysis: analysis
        });

        // Aggregate departments
        for (const dept of analysis.governmentDepartments) {
          if (allDepartments.has(dept.name)) {
            const existing = allDepartments.get(dept.name)!;
            existing.mentionCount++;
            existing.contexts.push(dept.context);
          } else {
            allDepartments.set(dept.name, {
              name: dept.name,
              mentionCount: 1,
              contexts: [dept.context]
            });
          }
        }

        // Aggregate agents
        for (const agent of analysis.identifiedAgents) {
          const key = `${agent.name}__${agent.department}`;
          if (allAgents.has(key)) {
            const existing = allAgents.get(key)!;
            existing.mentionCount++;
            existing.contexts.push(agent.context);
          } else {
            allAgents.set(key, {
              name: agent.name,
              department: agent.department,
              mentionCount: 1,
              contexts: [agent.context]
            });
          }
        }
      } catch (error) {
        console.error(`Error analyzing email ${email.id}:`, error);
      }
    }

    return {
      emailAnalyses: results,
      departmentSummary: Array.from(allDepartments.values()),
      agentSummary: Array.from(allAgents.values()),
      totalEmailsAnalyzed: emails.length
    };
  }
}

// Types
interface ProcessedEntity {
  text: string;
  type: string;
  score: number;
}

interface GovernmentDepartment {
  name: string;
  confidence: number;
  context: string;
}

interface IdentifiedAgent {
  name: string;
  department: string;
  confidence: number;
  context: string;
}

interface EmailContent {
  id: string;
  subject: string;
  date: string;
  content: string;
}

interface EmailAnalysisResult {
  emailId: string;
  subject: string;
  date: string;
  analysis: any;
}

interface DepartmentSummary {
  name: string;
  mentionCount: number;
  contexts: string[];
}

interface AgentSummary {
  name: string;
  department: string;
  mentionCount: number;
  contexts: string[];
}

interface BatchAnalysisResult {
  emailAnalyses: EmailAnalysisResult[];
  departmentSummary: DepartmentSummary[];
  agentSummary: AgentSummary[];
  totalEmailsAnalyzed: number;
}

export default new NLPService();
