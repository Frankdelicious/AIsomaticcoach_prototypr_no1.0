# AI Agent Implementation Guide - Technical Reference

## Week 1: CrewAI Agent Base

### Setup
```bash
pip install crewai
```

### Core Implementation
```python
from crewai import Agent, Task, Crew

agent = Agent(
    role='[YOUR_ROLE]',
    goal='[YOUR_GOAL]',
    backstory='[YOUR_BACKSTORY]',
    tools=[],  # web_search, text_summary, etc.
    verbose=True
)

task = Task(
    description='[TASK_DESCRIPTION]',
    agent=agent
)

crew = Crew(agents=[agent], tasks=[task])
result = crew.kickoff()
```

### Resources
- Deck: https://docs.google.com/presentation/d/18UVDFDn5H1mvGgsVV2xz02KuqXKHs8ee/edit?usp=sharing&ouid=108983880603476863262&rtpof=true&sd=true
- Code: https://drive.google.com/drive/folders/19Nijpp2v1tq_WU3eFSRt2kJ2dx0xKz10?usp=sharing

---

## Week 2: Nanda Adapter Integration

### Prerequisites
- AWS account with EC2 access
- Anthropic API key
- Domain/subdomain

### Setup
```bash
git clone [Nanda Adapter repo]
```

### Deployment to AWS EC2
Follow README for configuration. Adapter wraps agent with:
- A2A (Agent-to-Agent) protocol
- MCP tool calling
- Global registry registration

### Registry
- Portal: https://[Nanda Registry chat platform]
- Adapter enables agent discovery and messaging

### Resources
- Walkthrough: [Explanation deck]
- Office Hours Zoom: https://us06web.zoom.us/j/3909794805?pwd=w5WjaaEQyZfTqRglanjutaDHjab0IY.1

---

## Week 3: MCP Server Deployment

### Options
**A. Use existing MCP server:**
- Search: https://github.com/search?q=mcp&type=repositories

**B. Build custom MCP server**

### Deployment Platforms
- AWS
- Vercel: https://vercel.com
- Railway: https://railway.app
- Smithery: https://smithery.ai (MCP registry)

### Testing Hosts
- Claude Desktop
- ChatGPT
- Other MCP-enabled hosts

### Registry Addition
- Navigate to: https://join39.org
- Add MCP server under "Context Agents"

### Resources
- MCP Docs: https://docs.anthropic.com/en/docs/build-with-claude/mcp
- YouTube Intro: [Getting Started with MCP Servers]

---

## Week 4: Multimodal Agent (STT/TTS)

### STT Implementation
```python
import whisper

model = whisper.load_model("base")
result = model.transcribe("audio.mp3")
text = result["text"]
```

### TTS Implementation
```python
# Kokoro TTS or alternative
from [tts_library] import TTS

tts = TTS()
audio = tts.synthesize(text)
```

### Integration Pattern
```python
# Voice Interface
class VoiceAgent:
    def __init__(self, agent):
        self.agent = agent
        self.stt = whisper.load_model("base")
        self.tts = TTS()
    
    def process_audio(self, audio_input):
        text = self.stt.transcribe(audio_input)["text"]
        response = self.agent.process(text)
        audio_output = self.tts.synthesize(response)
        return audio_output
```

---

## Week 5: NEST Production Deployment

### AWS CLI Setup
```bash
# macOS
brew install awscli
aws --version
aws configure
# Input: Access Key, Secret, Region (us-east-1), Output (json)
```

### IAM Configuration
- Create IAM user with programmatic access
- Attach policy: `AmazonEC2FullAccess`

### NEST Deployment
```bash
git clone https://github.com/projnanda/NEST.git
cd NEST

bash scripts/aws-single-agent-deployment.sh \
  "agent-id" \
  "anthropic-api-key" \
  "Agent Name" \
  "domain" \
  "specialization" \
  "description" \
  "capabilities" \
  "registry-url" \
  "port" \
  "region" \
  "instance-type"
```

### Resources
- Demo: https://index.projectnanda.org/
- Repo: https://github.com/projnanda/NEST.git
- Deck: https://docs.google.com/presentation/d/19ja7bGAqjRxyarLAYhwdiOF7kakCHpy_DuholxchSko/edit?usp=sharing

### Optional: Multi-Agent Simulation
Deploy ~10 agents with varied parameters:
- Vary: agent-id, ports, names
- Test: Ring ping/pong for 60s
- Measure: mean latency, p95 latency, success rate

---

## Complete Implementation Structure

### Project Structure
```
my-ai-agent/
├── agent/
│   ├── __init__.py
│   ├── crewai_agent.py      # Week 1
│   └── nanda_wrapper.py     # Week 2
├── mcp/
│   ├── __init__.py
│   └── server.py            # Week 3
├── voice/
│   ├── __init__.py
│   ├── stt.py               # Week 4
│   └── tts.py               # Week 4
├── deployment/
│   ├── Dockerfile
│   ├── config.yaml
│   └── nest_deploy.sh       # Week 5
├── requirements.txt
└── main.py
```

### requirements.txt
```
crewai
openai-whisper
boto3
anthropic
```

### Dockerfile
```dockerfile
FROM python:3.10-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["python", "main.py"]
```

### config.yaml
```yaml
agent:
  id: agent-001
  name: "AI Assistant"
  domain: "software-engineering"
  specialization: "full-stack"

aws:
  region: us-east-1
  instance_type: t3.micro

api_keys:
  anthropic: ${ANTHROPIC_API_KEY}

nest:
  registry_url: https://index.projectnanda.org
  port: 8080
```

### main.py
```python
import os
from agent.crewai_agent import create_agent
from agent.nanda_wrapper import NandaAdapter
from mcp.server import MCPServer
from voice.stt import SpeechToText
from voice.tts import TextToSpeech

# Initialize components
agent = create_agent()
nanda = NandaAdapter(agent)
mcp_server = MCPServer()
stt = SpeechToText()
tts = TextToSpeech()

# Main loop
def main():
    # Register agent
    nanda.register()
    
    # Start MCP server
    mcp_server.start()
    
    # Process requests
    while True:
        # Handle audio input
        audio = get_audio_input()
        text = stt.transcribe(audio)
        
        # Process with agent
        response = agent.process(text, tools=mcp_server.tools)
        
        # Generate audio output
        audio_response = tts.synthesize(response)
        play_audio(audio_response)

if __name__ == "__main__":
    main()
```

---

## Error Handling Pattern

```python
import logging
from tenacity import retry, stop_after_attempt, wait_exponential

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=4, max=10))
def call_api(prompt):
    try:
        response = agent.process(prompt)
        logger.info(f"Success: {prompt[:50]}...")
        return response
    except APIError as e:
        logger.error(f"API Error: {e}")
        raise
    except ToolCallError as e:
        logger.error(f"Tool Error: {e}")
        return fallback_response()
```

---

## Testing Strategy

### Unit Tests
```python
import pytest

def test_agent_creation():
    agent = create_agent()
    assert agent.role is not None
    assert agent.goal is not None

def test_stt():
    stt = SpeechToText()
    text = stt.transcribe("test_audio.wav")
    assert isinstance(text, str)
    assert len(text) > 0

def test_mcp_server():
    server = MCPServer()
    tools = server.get_tools()
    assert len(tools) > 0
```

### Integration Tests
```python
def test_voice_to_agent_pipeline():
    # Record audio
    audio = record_audio(duration=3)
    
    # STT
    text = stt.transcribe(audio)
    assert text
    
    # Agent processing
    response = agent.process(text)
    assert response
    
    # TTS
    audio_out = tts.synthesize(response)
    assert audio_out
```

### A2A Communication Test
```python
def test_agent_discovery():
    # Register agent
    nanda.register()
    
    # Discover other agents
    agents = nanda.discover()
    assert len(agents) > 0
    
    # Send message
    response = nanda.send_message(agents[0], "Hello")
    assert response
```

---

## Deployment Checklist

### Pre-deployment
- [ ] All API keys in environment variables
- [ ] Config files validated
- [ ] Docker image builds successfully
- [ ] Local tests passing
- [ ] MCP server accessible

### AWS Deployment
- [ ] AWS CLI configured
- [ ] IAM user with EC2 access
- [ ] Security groups configured
- [ ] Domain/subdomain ready
- [ ] SSL certificates (if needed)

### Post-deployment
- [ ] Agent registered in Nanda Index
- [ ] Health check endpoint responding
- [ ] Logs streaming correctly
- [ ] A2A communication working
- [ ] MCP tools callable

---

## Monitoring & Debugging

### Log Levels
```python
# Development
logging.basicConfig(level=logging.DEBUG)

# Production
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('agent.log'),
        logging.StreamHandler()
    ]
)
```

### Key Metrics
```python
import time

class AgentMetrics:
    def __init__(self):
        self.request_count = 0
        self.total_latency = 0
        self.errors = 0
    
    def record_request(self, latency):
        self.request_count += 1
        self.total_latency += latency
    
    def record_error(self):
        self.errors += 1
    
    def get_stats(self):
        return {
            "requests": self.request_count,
            "avg_latency": self.total_latency / max(self.request_count, 1),
            "error_rate": self.errors / max(self.request_count, 1)
        }
```

---

## Environment Variables Template

```bash
# .env
ANTHROPIC_API_KEY=sk-ant-xxx
OPENAI_API_KEY=sk-xxx  # if using OpenAI tools

# AWS
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
AWS_REGION=us-east-1

# Agent Config
AGENT_ID=agent-001
AGENT_NAME="My AI Agent"
AGENT_DOMAIN="software-engineering"

# NEST
NEST_REGISTRY_URL=https://index.projectnanda.org
NEST_PORT=8080

# MCP
MCP_SERVER_PORT=3000
```

---

## Quick Start Commands

```bash
# 1. Clone and setup
git clone [your-repo]
cd my-ai-agent
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure
cp .env.example .env
# Edit .env with your keys

# 4. Test locally
python main.py

# 5. Build Docker
docker build -t my-ai-agent .

# 6. Deploy to AWS
bash deployment/nest_deploy.sh

# 7. Verify
curl http://[your-agent-url]/health
```

---

## Architecture Flow

```
User Input (Audio/Text)
    ↓
[STT] ← Whisper
    ↓
Agent (CrewAI)
    ↓
[Nanda Adapter] ← A2A Protocol
    ↓
[MCP Server] ← External Tools
    ↓
Response Generation
    ↓
[TTS] ← Kokoro/etc
    ↓
Audio/Text Output
```

---

## Key URLs Reference

- **NANDA Index**: https://index.projectnanda.org/
- **NEST Repo**: https://github.com/projnanda/NEST.git
- **Join39 (MCP Registry)**: https://join39.org
- **Anthropic MCP Docs**: https://docs.anthropic.com/en/docs/build-with-claude/mcp
- **GitHub MCP Search**: https://github.com/search?q=mcp&type=repositories
- **Vercel**: https://vercel.com
- **Railway**: https://railway.app
- **Smithery**: https://smithery.ai

---

## Implementation Priority

### Phase 1: MVP (Week 1)
1. Install CrewAI
2. Create basic agent
3. Test with simple prompts
4. Document behavior

### Phase 2: Networking (Week 2-3)
1. Wrap with Nanda Adapter
2. Deploy to EC2
3. Register in Nanda Index
4. Deploy MCP server
5. Test A2A communication

### Phase 3: Enhancement (Week 4)
1. Add STT (Whisper)
2. Add TTS (Kokoro)
3. Build voice pipeline
4. Integration testing

### Phase 4: Production (Week 5)
1. Configure AWS CLI
2. Use NEST deployment scripts
3. Monitor agent health
4. Verify all endpoints
5. Performance testing

---

## Common Issues & Solutions

### Issue: Anthropic API Rate Limits
```python
from anthropic import RateLimitError
import time

def call_with_backoff(func, max_retries=5):
    for i in range(max_retries):
        try:
            return func()
        except RateLimitError:
            wait_time = (2 ** i) + random.random()
            time.sleep(wait_time)
    raise Exception("Max retries exceeded")
```

### Issue: MCP Server Not Responding
- Check port binding: `netstat -an | grep [PORT]`
- Verify security groups allow traffic
- Check MCP server logs: `docker logs [container]`

### Issue: Agent Not in Registry
- Verify Nanda Adapter configuration
- Check network connectivity to registry
- Ensure agent ID is unique
- Review registration logs

### Issue: Voice Pipeline Latency
- Use streaming where possible
- Implement VAD (Voice Activity Detection)
- Cache TTS responses for common phrases
- Optimize model sizes (e.g., whisper "tiny" vs "base")

---

## Performance Optimization

### Async Processing
```python
import asyncio

async def process_request(audio):
    # Parallel STT and agent warmup
    text_task = asyncio.create_task(stt.transcribe(audio))
    warmup_task = asyncio.create_task(agent.warmup())
    
    text = await text_task
    await warmup_task
    
    response = await agent.process_async(text)
    audio = await tts.synthesize_async(response)
    
    return audio
```

### Caching Strategy
```python
from functools import lru_cache

@lru_cache(maxsize=100)
def get_common_response(query_hash):
    return agent.process(query)

# Use for frequently asked questions
```

### Resource Management
```python
# Limit concurrent requests
from asyncio import Semaphore

class RateLimitedAgent:
    def __init__(self, agent, max_concurrent=10):
        self.agent = agent
        self.semaphore = Semaphore(max_concurrent)
    
    async def process(self, input):
        async with self.semaphore:
            return await self.agent.process(input)
```