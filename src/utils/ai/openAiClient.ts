
import { toast } from 'sonner';

export interface OpenAICompletionParams {
  model: string;
  messages: { role: string; content: string }[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
    index: number;
  }[];
}

class OpenAIClient {
  private static instance: OpenAIClient;
  private apiKey?: string;
  private baseUrl = 'https://api.openai.com/v1';

  private constructor() {
    // Private constructor for singleton pattern
  }

  public static getInstance(): OpenAIClient {
    if (!OpenAIClient.instance) {
      OpenAIClient.instance = new OpenAIClient();
    }
    return OpenAIClient.instance;
  }

  public setApiKey(key: string): void {
    this.apiKey = key;
  }

  public async generateCompletion(params: OpenAICompletionParams): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not set');
    }

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: params.model || 'gpt-4o-mini',
          messages: params.messages,
          temperature: params.temperature || 0.7,
          max_tokens: params.maxTokens || 1000,
          stream: params.stream || false,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`OpenAI API error: ${error}`);
      }

      // Handle streaming responses
      if (params.stream) {
        return this.handleStreamingResponse(response);
      }

      // Handle regular responses
      const data = await response.json() as ChatCompletionResponse;
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Error calling OpenAI:', error);
      toast.error('AI service error', {
        description: 'There was a problem generating AI content',
      });
      return 'I apologize, but I encountered an error processing your request.';
    }
  }

  private async handleStreamingResponse(response: Response): Promise<string> {
    // For streaming, we'll return a placeholder message
    // In a real implementation, you'd handle the stream with a callback
    // or by returning a ReadableStream
    
    // This is a simplified implementation
    const reader = response.body?.getReader();
    let result = '';
    
    if (reader) {
      try {
        let done = false;
        
        while (!done) {
          const { value, done: doneReading } = await reader.read();
          done = doneReading;
          
          if (done) break;
          
          // Process chunks (in a real implementation, this would
          // parse SSE format and extract content)
          const chunk = new TextDecoder().decode(value);
          const lines = chunk
            .split('\n')
            .filter(line => line.trim() !== '' && line.trim() !== 'data: [DONE]')
            .map(line => line.replace(/^data: /, '').trim());
            
          for (const line of lines) {
            try {
              if (line) {
                const parsedLine = JSON.parse(line);
                const content = parsedLine.choices[0]?.delta?.content || '';
                result += content;
              }
            } catch (e) {
              // Skip unparseable lines
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    }
    
    return result;
  }
}

export default OpenAIClient.getInstance();
