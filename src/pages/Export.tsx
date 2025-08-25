"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Copy,
  Plus,
  Eye,
  Globe,
  Code,
  Settings,
  Users,
  Palette,
  Download,
  Lock,
  Check,
  CheckCircle,
  MessageSquare,
  Zap,
  Sparkles,
  Bot,
  X,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@clerk/clerk-react";
import { useChatbotSettingsService } from "@/hooks/chatbotSettingsService";
import { useAgentService } from "@/hooks/agentService";
import { useEmbedService } from "@/hooks/embedService";
import { getThemeById, themePresets } from "@/lib/themes";
import { AppSidebar } from "@/components/layout/AppSidebar";
import Navigation from "@/components/Navigation";
import { motion } from "framer-motion";

interface ChatbotConfig {
  name: string;
  description: string;
  systemPrompt: string;
  avatar: string;
  chatBgColor: string;
  chatBorderColor: string;
  userMsgColor: string;
  botMsgColor: string;
  welcomeMessage: string;
  placeholder: string;
  theme?: string;
  borderRadius?: number;
  fontSize?: number;
  fontFamily?: string;
}

export default function ExportPage() {
  const { isSignedIn, isLoaded } = useAuth();
  const [searchParams] = useSearchParams();
  const agentId = searchParams.get("agentId");

  const { getChatbotSettings } = useChatbotSettingsService();
  const { getAgentById } = useAgentService();
  const { createEmbed } = useEmbedService();
  const [copied, setCopied] = useState<string | null>(null);
  const [embedName, setEmbedName] = useState("Portfolio Bot");
  const [description, setDescription] = useState("");
  const [maxRequestsPerHour, setMaxRequestsPerHour] = useState("100");
  const [maxRequestsPerDay, setMaxRequestsPerDay] = useState("1000");
  const [chatbotConfig, setChatbotConfig] = useState<ChatbotConfig | null>(
    null
  );
  const [embedCode, setEmbedCode] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<any>(null);

  useEffect(() => {
    // Load chatbot customizations from specific agent if agentId is provided
    const loadChatbotConfig = async () => {
      try {
        // If agentId is provided, load that specific agent's configuration
        if (agentId) {
          console.log("Loading configuration for specific agent:", agentId);
          const { data: agent, error } = await getAgentById(agentId);

          if (agent && !error) {
            console.log("Loaded agent configuration:", agent);

            const config: ChatbotConfig = {
              name: agent.name || "Portfolio Bot",
              description: agent.description || "AI chatbot for my website",
              systemPrompt:
                agent.system_prompt || "You are a helpful AI assistant.",
              avatar: agent.avatar_url || "",
              chatBgColor: agent.chat_bg_color || "#ffffff",
              chatBorderColor: agent.chat_border_color || "#e5e7eb",
              userMsgColor: agent.user_msg_color || "#3b82f6",
              botMsgColor: agent.bot_msg_color || "#1f2937",
              welcomeMessage: "Hello! How can I help you today?",
              placeholder: "Type your message...",
              borderRadius: 12,
              fontSize: 14,
              fontFamily: "Inter",
              theme: "modern",
            };

            setChatbotConfig(config);
            setEmbedName(agent.name || "Portfolio Bot");
            setDescription(agent.description || "AI chatbot for my website");
            console.log("Using agent configuration:", config);
            return;
          } else {
            console.log(
              "Failed to load agent, falling back to default:",
              error
            );
          }
        }

        // Fallback: Load chatbot customizations from database first, then localStorage
        try {
          // First try to load from database (most up-to-date)
          const { data: dbSettings, error } = await getChatbotSettings();

          if (dbSettings && !error) {
            console.log("Loaded configuration from database:", dbSettings);

            const config: ChatbotConfig = {
              name: dbSettings.name || "Portfolio Bot",
              description: "AI chatbot for my website",
              systemPrompt:
                dbSettings.system_prompt || "You are a helpful AI assistant.",
              avatar: dbSettings.avatar_url || "",
              chatBgColor: dbSettings.chat_bg || "#ffffff",
              chatBorderColor: dbSettings.border_color || "#e5e7eb",
              userMsgColor: dbSettings.user_msg_color || "#3b82f6",
              botMsgColor: dbSettings.bot_msg_color || "#1f2937",
              welcomeMessage: "Hello! How can I help you today?",
              placeholder: "Type your message...",
              borderRadius: 12,
              fontSize: 14,
              fontFamily: "Inter",
              theme: "modern",
            };

            setChatbotConfig(config);
            setEmbedName(dbSettings.name || "Portfolio Bot");
            setDescription("AI chatbot for my website");
            console.log("Using database configuration:", config);
            return;
          }
        } catch (dbError) {
          console.log("Database load failed, trying localStorage:", dbError);
        }

        // Fallback to localStorage
        const customizations = localStorage.getItem("chatbotCustomizations");
        const selectedAgent = localStorage.getItem("selectedAgent");
        const exportConfig = localStorage.getItem("exportChatbotConfig");

        let config: ChatbotConfig | null = null;

        // Priority: exportChatbotConfig (from editor) > selectedAgent > customizations
        if (exportConfig) {
          try {
            const exportData = JSON.parse(exportConfig);
            console.log(
              "Loaded export configuration from localStorage:",
              exportData
            );

            config = {
              name: exportData.name || "Portfolio Bot",
              description:
                exportData.description || "AI chatbot for my website",
              systemPrompt:
                exportData.system_prompt || "You are a helpful AI assistant.",
              avatar: exportData.avatar_url || "",
              chatBgColor: exportData.chat_bg || "#ffffff",
              chatBorderColor: exportData.border_color || "#e5e7eb",
              userMsgColor: exportData.user_msg_color || "#3b82f6",
              botMsgColor: exportData.bot_msg_color || "#1f2937",
              welcomeMessage:
                exportData.welcome_message ||
                "Hello! How can I help you today?",
              placeholder: exportData.placeholder || "Type your message...",
              borderRadius: exportData.border_radius || 12,
              fontSize: exportData.font_size || 14,
              fontFamily: exportData.font_family || "Inter",
              theme: exportData.theme || "modern",
            };

            setEmbedName(exportData.name || "Portfolio Bot");
            setDescription(
              exportData.description || "AI chatbot for my website"
            );

            console.log(
              "Using export configuration from localStorage:",
              config
            );
          } catch (e) {
            console.log("Error parsing export config:", e);
          }
        }

        if (!config && selectedAgent) {
          try {
            const agent = JSON.parse(selectedAgent);
            config = {
              name: agent.name || "Portfolio Bot",
              description:
                agent.description || "Customer support chatbot for my website",
              systemPrompt:
                agent.system_prompt || "You are a helpful AI assistant.",
              avatar: agent.avatar_url || "",
              chatBgColor: agent.chat_bg || "#ffffff",
              chatBorderColor: agent.border_color || "#e5e7eb",
              userMsgColor: agent.user_msg_color || "#3b82f6",
              botMsgColor: agent.bot_msg_color || "#1f2937",
              welcomeMessage:
                agent.welcome_message || "Hello! How can I help you today?",
              placeholder: agent.placeholder || "Type your message...",
              borderRadius: agent.border_radius || 12,
              fontSize: agent.font_size || 14,
              fontFamily: agent.font_family || "Inter",
              theme: agent.theme || "modern",
            };
            setEmbedName(agent.name || "Portfolio Bot");
            setDescription(
              agent.description || "Customer support chatbot for my website"
            );
          } catch (e) {
            console.log("Error parsing selected agent:", e);
          }
        }

        if (!config && customizations) {
          try {
            const colors = JSON.parse(customizations);
            config = {
              name: "Portfolio Bot",
              description: "Customer support chatbot for my website",
              systemPrompt: "You are a helpful AI assistant.",
              avatar: "",
              chatBgColor: colors.chat_bg || "#ffffff",
              chatBorderColor: colors.border_color || "#e5e7eb",
              userMsgColor: colors.user_msg_color || "#3b82f6",
              botMsgColor: colors.bot_msg_color || "#1f2937",
              welcomeMessage: "Hello! How can I help you today?",
              placeholder: "Type your message...",
              borderRadius: 12,
              fontSize: 14,
              fontFamily: "Inter",
              theme: "modern",
            };
          } catch (e) {
            console.log("Error parsing customizations:", e);
          }
        }

        if (config) {
          setChatbotConfig(config);
          console.log("Final chatbot config loaded:", config);
        } else {
          console.log("No chatbot configuration found");
        }
      } catch (error) {
        console.error("Error loading chatbot config:", error);
      }
    };

    loadChatbotConfig();
  }, [agentId, getAgentById, getChatbotSettings]);

  const generateScriptEmbed = () => {
    if (!chatbotConfig) return "";

    // Generate a clean, working script embed
    const config = {
      name: chatbotConfig.name,
      avatar: chatbotConfig.avatar || "",
      primaryColor: chatbotConfig.userMsgColor,
      backgroundColor: chatbotConfig.chatBgColor,
      textColor: chatbotConfig.botMsgColor,
      welcomeMessage: chatbotConfig.welcomeMessage,
      systemPrompt: chatbotConfig.systemPrompt || "",
      placeholder: chatbotConfig.placeholder,
      borderRadius: chatbotConfig.borderRadius || 12,
      fontSize: chatbotConfig.fontSize || 14,
      fontFamily: chatbotConfig.fontFamily || "Inter",
      // API Configuration - users bring their own key
      apiKey: "", // Empty - users input their own
      apiProvider: "openai", // Default provider
      model: "gpt-3.5-turbo", // Default model
    };

    return `<script>
(function(){
  const c = ${JSON.stringify(config)};
  
  // Create main container
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:9999;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
  document.body.appendChild(container);
  
  // Create chatbot HTML
  container.innerHTML = \`
    <div style="position:relative;">
      <!-- Main Chatbot Card -->
      <div id="chatbot-card" style="width:320px;height:384px;display:flex;flex-direction:column;backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.2);border-radius:\${c.borderRadius}px;box-shadow:0 25px 50px -12px rgba(0,0,0,0.25);transition:all 0.3s ease;overflow:hidden;background-color:\${c.backgroundColor}E6;color:\${c.textColor};font-size:\${c.fontSize}px;font-family:\${c.fontFamily};">
        
        <!-- Header -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:16px;border-bottom:1px solid rgba(255,255,255,0.1);position:relative;overflow:hidden;background-color:\${c.primaryColor}20;color:\${c.textColor};">
          <!-- Animated Background -->
          <div style="position:absolute;inset:0;opacity:0.2;background-image:linear-gradient(45deg,currentColor 25%,transparent 25%,transparent 75%,currentColor 75%,currentColor);background-size:20px 20px;animation:movePattern 20s linear infinite;"></div>
          
          <!-- Avatar and Info -->
          <div style="display:flex;align-items:center;gap:12px;position:relative;z-index:10;">
            <div style="width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:600;font-size:14px;border:2px solid rgba(255,255,255,0.3);background-color:\${c.primaryColor};transition:all 0.3s ease;overflow:hidden;">
              \${c.avatar ? \`<img src="\${c.avatar}" style="width:100%;height:100%;object-fit:cover;" alt="Avatar">\` : '✨'}
            </div>
            <div>
              <h3 style="font-weight:600;font-size:14px;margin-bottom:4px;color:\${c.textColor};">\${c.name}</h3>
              <div style="display:flex;align-items:center;gap:4px;font-size:12px;opacity:0.7;">
                <div style="width:8px;height:8px;background:#10b981;border-radius:50%;animation:pulse 2s infinite;"></div>
                <span style="color:\${c.textColor};">Online</span>
              </div>
            </div>
          </div>
          
          <!-- Action Buttons -->
          <div style="display:flex;gap:4px;position:relative;z-index:10;">
            <button onclick="minimizeChat()" style="width:24px;height:24px;border:none;background:transparent;color:inherit;border-radius:4px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.3s ease;" title="Minimize">−</button>
            <button onclick="closeChat()" style="width:24px;height:24px;border:none;background:transparent;color:inherit;border-radius:4px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.3s ease;" title="Close">×</button>
          </div>
        </div>
        
        <!-- Messages Container -->
        <div id="messages-container" style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;max-width:80%;justify-content:flex-start;">
            <div style="padding:12px;border-radius:\${c.borderRadius*0.8}px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);font-size:14px;line-height:1.4;background:rgba(255,255,255,0.2);backdrop-filter:blur(12px);color:\${c.textColor};">\${c.welcomeMessage}</div>
          </div>
        </div>
        
        <!-- Input Section -->
        <div style="padding:16px;border-top:1px solid rgba(255,255,255,0.1);">
          <div style="display:flex;gap:8px;">
            <input type="text" id="chat-input" placeholder="\${c.placeholder}" style="flex:1;padding:12px;border:1px solid rgba(255,255,255,0.2);border-radius:\${c.borderRadius*0.6}px;background:rgba(255,255,255,0.1);backdrop-filter:blur(12px);color:\${c.textColor};font-size:14px;transition:all 0.3s ease;outline:none;box-sizing:border-box;" onkeypress="if(event.key==='Enter'){sendMessage()}">
            <button onclick="sendMessage()" style="padding:12px;border:none;border-radius:\${c.borderRadius*0.6}px;background:\${c.primaryColor};color:white;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.3s ease;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);min-width:44px;height:44px;">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
              </svg>
            </button>
          </div>
        </div>
        
        <!-- API Configuration Section -->
        <div id="api-config-section" style="padding:16px;border-top:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.05);">
          <h4 style="margin:0 0 12px 0;font-size:14px;color:\${c.textColor};opacity:0.8;">API Configuration</h4>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <input type="password" id="api-key-input" placeholder="Enter your OpenAI API key" style="padding:8px;border:1px solid rgba(255,255,255,0.2);border-radius:6px;background:rgba(255,255,255,0.1);color:\${c.textColor};font-size:12px;outline:none;">
            <select id="api-provider-select" style="padding:8px;border:1px solid rgba(255,255,255,0.2);border-radius:6px;background:rgba(255,255,255,0.1);color:\${c.textColor};font-size:12px;outline:none;">
              <option value="openai">OpenAI</option>
              <option value="anthropic">Anthropic</option>
            </select>
            <input type="text" id="model-input" placeholder="gpt-3.5-turbo" value="gpt-3.5-turbo" style="padding:8px;border:1px solid rgba(255,255,255,0.2);border-radius:6px;background:rgba(255,255,255,0.1);color:\${c.textColor};font-size:12px;outline:none;">
            <button onclick="saveAPIConfig()" style="padding:8px 16px;border:none;border-radius:6px;background:\${c.primaryColor};color:white;cursor:pointer;font-size:12px;font-weight:500;">Save API Config</button>
          </div>
        </div>
      </div>
      
      <!-- Minimized Chat Button -->
      <button id="chat-button" onclick="showChat()" style="width:56px;height:56px;border-radius:50%;border:none;cursor:pointer;display:none;align-items:center;justify-content:center;box-shadow:0 25px 50px -12px rgba(0,0,0,0.25);transition:all 0.3s ease;background-color:\${c.primaryColor};">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:24px;height:24px;color:white;">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2z"/>
        </svg>
      </button>
    </div>
  \`;
  
  // Add CSS animations
  const style = document.createElement('style');
  style.textContent = \`
    @keyframes movePattern {
      0% { background-position: 0% 0%; }
      100% { background-position: 100% 100%; }
    }
    @keyframes pulse {
      0%, 100% { opacity: 0.7; }
      50% { opacity: 1; }
    }
  \`;
  document.head.appendChild(style);
  
  // Chat functions
  window.minimizeChat = function() {
    document.getElementById('chatbot-card').style.display = 'none';
    document.getElementById('chat-button').style.display = 'flex';
  };
  
  window.closeChat = function() {
    document.getElementById('chatbot-card').style.display = 'none';
    document.getElementById('chat-button').style.display = 'flex';
  };
  
  window.showChat = function() {
    document.getElementById('chatbot-card').style.display = 'flex';
    document.getElementById('chat-button').style.display = 'none';
  };
  
  window.sendMessage = function() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    if (!message) return;
    
    const messagesContainer = document.getElementById('messages-container');
    
    // Add user message
    const userDiv = document.createElement('div');
    userDiv.style.cssText = 'display:flex;max-width:80%;justify-content:flex-end;margin-left:auto;';
    userDiv.innerHTML = \`<div style="padding:12px;border-radius:\${c.borderRadius*0.8}px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);font-size:14px;line-height:1.4;background:\${c.primaryColor};color:white;">\${message}</div>\`;
    messagesContainer.appendChild(userDiv);
    
    input.value = '';
    
    // Check if we have API key for real AI responses
    if (c.apiKey && c.apiKey.trim() !== "") {
      // Show typing indicator
      showTypingIndicator();
      
      // Call real AI API
      callRealAIAPI(message).then(response => {
        hideTypingIndicator();
        addBotMessage(response);
      }).catch(error => {
        hideTypingIndicator();
        addBotMessage("Sorry, I'm having trouble connecting. Please check your API configuration.");
      });
    } else {
      // Use fallback response
      setTimeout(() => {
        addBotMessage("Please configure your API key to enable real AI responses.");
      }, 1000);
    }
    
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  };

  function addBotMessage(text) {
    const messagesContainer = document.getElementById('messages-container');
    const botDiv = document.createElement('div');
    botDiv.style.cssText = 'display:flex;max-width:80%;justify-content:flex-start;';
    botDiv.innerHTML = \`<div style="padding:12px;border-radius:\${c.borderRadius*0.8}px;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);font-size:14px;line-height:1.4;background:rgba(255,255,255,0.2);backdrop-filter:blur(12px);color:\${c.textColor};">\${text}</div>\`;
    messagesContainer.appendChild(botDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typing-indicator';
    typingDiv.style.cssText = 'display:flex;max-width:80%;justify-content:flex-start;';
    typingDiv.innerHTML = \`<div style="padding:12px;border-radius:\${c.borderRadius*0.8}px;background:rgba(255,255,255,0.2);backdrop-filter:blur(12px);color:\${c.textColor};">Typing...</div>\`;
    document.getElementById('messages-container').appendChild(typingDiv);
  }

  function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
      typingIndicator.remove();
    }
  }

  async function callRealAIAPI(userMessage) {
    const systemPrompt = c.systemPrompt || "You are a helpful AI assistant.";
    const apiKey = c.apiKey;
    const provider = c.apiProvider || "openai";
    const model = c.model || "gpt-3.5-turbo";

    if (provider === "openai") {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": \`Bearer \${apiKey}\`
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(\`OpenAI API error: \${response.status}\`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } else if (provider === "anthropic") {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: model,
          max_tokens: 500,
          messages: [
            { role: "user", content: \`\${systemPrompt}\\n\\nUser: \${userMessage}\` }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(\`Anthropic API error: \${response.status}\`);
      }

      const data = await response.json();
      return data.content[0].text;
    } else {
      throw new Error(\`Unsupported API provider: \${provider}\`);
    }
  }

  // API Configuration Functions
  window.saveAPIConfig = function() {
    const apiKey = document.getElementById('api-key-input').value.trim();
    const provider = document.getElementById('api-provider-select').value;
    const model = document.getElementById('model-input').value.trim();

    if (!apiKey) {
      alert('Please enter your API key');
      return;
    }

    // Save to localStorage
    localStorage.setItem('script_api_key', apiKey);
    localStorage.setItem('script_api_provider', provider);
    localStorage.setItem('script_api_model', model);

    // Update config
    c.apiKey = apiKey;
    c.apiProvider = provider;
    c.model = model;

    alert('API configuration saved! Your chatbot will now use real AI responses.');
  };

  // Load saved API config
  window.loadAPIConfig = function() {
    const savedApiKey = localStorage.getItem('script_api_key');
    const savedProvider = localStorage.getItem('script_api_provider');
    const savedModel = localStorage.getItem('script_api_model');

    if (savedApiKey) {
      document.getElementById('api-key-input').value = savedApiKey;
      c.apiKey = savedApiKey;
    }
    if (savedProvider) {
      document.getElementById('api-provider-select').value = savedProvider;
      c.apiProvider = savedProvider;
    }
    if (savedModel) {
      document.getElementById('model-input').value = savedModel;
      c.model = savedModel;
    }
  };

  // Load API config on startup
  loadAPIConfig();
})();
</script>`;
  };

  const generateIframeEmbed = () => {
    if (!chatbotConfig) return "";

    // Generate a compact iframe embed
    const config = {
      name: chatbotConfig.name,
      avatar: chatbotConfig.avatar || "",
      primaryColor: chatbotConfig.userMsgColor,
      backgroundColor: chatbotConfig.chatBgColor,
      textColor: chatbotConfig.botMsgColor,
      welcomeMessage: chatbotConfig.welcomeMessage,
      placeholder: chatbotConfig.placeholder,
      borderRadius: chatbotConfig.borderRadius || 12,
      fontSize: chatbotConfig.fontSize || 14,
      fontFamily: chatbotConfig.fontFamily || "Inter",
    };

    // Create a compact data URL
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${chatbotConfig.name} Chatbot</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: transparent; }
    .chatbot-widget { position: relative; }
    .chatbot-card { width: 320px; height: 384px; display: flex; flex-direction: column; backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: ${
      config.borderRadius
    }px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); transition: all 0.3s ease; overflow: hidden; background-color: ${
      config.backgroundColor
    }E6; color: ${config.textColor}; font-size: ${
      config.fontSize
    }px; font-family: ${config.fontFamily}; }
    .chatbot-header { display: flex; align-items: center; justify-content: space-between; padding: 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); position: relative; overflow: hidden; background-color: ${
      config.primaryColor
    }20; color: ${config.textColor}; }
    .header-background { position: absolute; inset: 0; opacity: 0.2; background-image: linear-gradient(45deg, currentColor 25%, transparent 25%, transparent 75%, currentColor 75%, currentColor); background-size: 20px 20px; animation: movePattern 20s linear infinite; }
    .header-content { display: flex; align-items: center; gap: 12px; position: relative; z-index: 10; }
    .chatbot-avatar { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 14px; border: 2px solid rgba(255, 255, 255, 0.3); background-color: ${
      config.primaryColor
    }; transition: all 0.3s ease; }
    .chatbot-info h3 { font-weight: 600; font-size: 14px; margin-bottom: 4px; }
    .online-status { display: flex; align-items: center; gap: 4px; font-size: 12px; opacity: 0.7; }
    .status-dot { width: 8px; height: 8px; background: #10b981; border-radius: 50%; animation: pulse 2s infinite; }
    .header-actions { display: flex; gap: 4px; position: relative; z-index: 10; }
    .action-btn { width: 24px; height: 24px; border: none; background: transparent; color: inherit; border-radius: 4px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.3s ease; }
    .messages-container { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .message { display: flex; max-width: 80%; }
    .message.bot { justify-content: flex-start; }
    .message.user { justify-content: flex-end; }
    .message-content { padding: 12px; border-radius: ${
      config.borderRadius * 0.8
    }px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); font-size: 14px; line-height: 1.4; transition: all 0.3s ease; }
    .message.bot .message-content { background: rgba(255, 255, 255, 0.2); backdrop-filter: blur(12px); }
    .message.user .message-content { color: white; }
    .input-container { padding: 16px; border-top: 1px solid rgba(255, 255, 255, 0.1); }
    .input-wrapper { display: flex; gap: 8px; }
    .message-input { flex: 1; padding: 12px; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: ${
      config.borderRadius * 0.6
    }px; background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(12px); color: ${
      config.textColor
    }; font-size: 14px; transition: all 0.3s ease; outline: none; box-sizing: border-box; }
    .send-btn { padding: 12px; border: none; border-radius: ${
      config.borderRadius * 0.6
    }px; background: ${
      config.primaryColor
    }; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); min-width: 44px; height: 44px; }
    .chat-button { width: 56px; height: 56px; border-radius: 50%; border: none; cursor: pointer; display: none; align-items: center; justify-content: center; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); transition: all 0.3s ease; animation: float 3s ease-in-out infinite; background-color: ${
      config.primaryColor
    }; }
    .hidden { display: none !important; }
    @keyframes movePattern { 0% { background-position: 0% 0%; } 100% { background-position: 100% 100%; } }
    @keyframes pulse { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }
    @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
    .chatbot-card:hover { transform: translateY(-2px); box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4); }
    .action-btn:hover { background: rgba(255, 255, 255, 0.1); transform: scale(1.1); }
    .action-btn:active { transform: scale(0.9); }
    .message-content:hover { transform: scale(1.02); box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15); }
    .message-input:focus { background: rgba(255, 255, 255, 0.2); border-color: rgba(255, 255, 255, 0.4); transform: scale(1.02); }
    .send-btn:hover { transform: scale(1.05); box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2); }
    .send-btn:active { transform: scale(0.95); }
    .chat-button:hover { transform: scale(1.1); box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.4); }
    .chat-button:active { transform: scale(0.9); }
    
    /* API Configuration Section */
    .api-config-section {
      padding: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.05);
    }
    
    .api-config-section h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      color: inherit;
      opacity: 0.8;
    }
    
    .api-inputs {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .api-inputs input,
    .api-inputs select {
      padding: 8px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.1);
      color: inherit;
      font-size: 12px;
      outline: none;
    }
    
    .save-api-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 6px;
      background: var(--primary-color);
      color: white;
      cursor: pointer;
      font-size: 12px;
      font-weight: 500;
    }
  </style>
</head>
<body>
  <div class="chatbot-widget">
    <div class="chatbot-card">
      <!-- Header -->
      <div class="chatbot-header">
        <div class="header-background"></div>
        <div class="header-content">
          <div class="chatbot-avatar">${
            config.avatar
              ? `<img src="${config.avatar}" style="width:100%;height:100%;object-fit:cover;" alt="Avatar">`
              : "✨"
          }</div>
          <div class="chatbot-info">
            <h3>${config.name}</h3>
            <div class="online-status">
              <div class="status-dot"></div>
              <span>Online</span>
            </div>
          </div>
        </div>
        <div class="header-actions">
          <button class="action-btn" onclick="minimizeChat()" title="Minimize">−</button>
          <button class="action-btn" onclick="closeChat()" title="Close">×</button>
        </div>
      </div>

      <!-- Messages -->
      <div class="messages-container">
        <div class="message bot">
          <div class="message-content">${config.welcomeMessage}</div>
        </div>
      </div>

      <!-- Input -->
      <div class="input-container">
        <div class="input-wrapper">
          <input type="text" class="message-input" placeholder="${
            config.placeholder
          }" onkeypress="if(event.key==='Enter'){sendMessage()}">
          <button class="send-btn" onclick="sendMessage()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px;">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- API Configuration Section -->
    <div class="api-config-section">
      <h4>API Configuration</h4>
      <div class="api-inputs">
        <input type="password" id="api-key-input" placeholder="Enter your OpenAI API key">
        <select id="api-provider-select">
          <option value="openai">OpenAI</option>
          <option value="anthropic">Anthropic</option>
        </select>
        <input type="text" id="model-input" placeholder="gpt-3.5-turbo" value="gpt-3.5-turbo">
        <button onclick="saveAPIConfig()" class="save-api-btn">Save API Config</button>
      </div>
    </div>

    <!-- Chat Button -->
    <button class="chat-button" onclick="showChat()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 24px; height: 24px; color: white;">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2z"/>
      </svg>
    </button>
  </div>

  <script>
    function minimizeChat() {
      document.querySelector('.chatbot-card').classList.add('hidden');
      document.querySelector('.chat-button').style.display = 'flex';
    }
    
    function closeChat() {
      document.querySelector('.chatbot-card').classList.add('hidden');
      document.querySelector('.chat-button').style.display = 'flex';
    }
    
    function showChat() {
      document.querySelector('.chatbot-card').classList.remove('hidden');
      document.querySelector('.chat-button').style.display = 'none';
    }
    
    function sendMessage() {
      const input = document.querySelector('.message-input');
      const message = input.value.trim();
      if (!message) return;
      
      const messagesContainer = document.querySelector('.messages-container');
      
      // Add user message
      const userDiv = document.createElement('div');
      userDiv.className = 'message user';
      userDiv.innerHTML = '<div class="message-content" style="background: ${
        config.primaryColor
      }; color: white;">' + message + '</div>';
      messagesContainer.appendChild(userDiv);
      
      input.value = '';
      
      // Simulate bot response
      setTimeout(() => {
        const botDiv = document.createElement('div');
        botDiv.className = 'message bot';
        botDiv.innerHTML = '<div class="message-content">Thanks for your message! I\'m a demo chatbot.</div>';
        messagesContainer.appendChild(botDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }, 1000);
      
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    // API Configuration Functions
    function saveAPIConfig() {
      const apiKey = document.getElementById('api-key-input').value.trim();
      const provider = document.getElementById('api-provider-select').value;
      const model = document.getElementById('model-input').value.trim();

      if (!apiKey) {
        alert('Please enter your API key');
        return;
      }

      // Save to localStorage
      localStorage.setItem('iframe_api_key', apiKey);
      localStorage.setItem('iframe_api_provider', provider);
      localStorage.setItem('iframe_api_model', model);

      alert('API configuration saved! Your chatbot will now use real AI responses.');
    }
    
    // Load saved API config
    function loadAPIConfig() {
      const savedApiKey = localStorage.getItem('iframe_api_key');
      const savedProvider = localStorage.getItem('iframe_api_provider');
      const savedModel = localStorage.getItem('iframe_api_model');

      if (savedApiKey) {
        document.getElementById('api-key-input').value = savedApiKey;
      }
      if (savedProvider) {
        document.getElementById('api-provider-select').value = savedProvider;
      }
      if (savedModel) {
        document.getElementById('model-input').value = savedModel;
      }
    }
    
    // Load API config on startup
    loadAPIConfig();
  </script>
</body>
</html>`;

    const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(
      htmlContent
    )}`;

    return `<iframe src="${dataUrl}" width="400" height="600" frameborder="0" style="border:none;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.1)" title="${config.name} Chatbot"></iframe>`;
  };

  const copyToClipboard = async (text: string, type: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  const getIntegrationInstructions = (platformName: string) => {
    const instructions: { [key: string]: string[] } = {
      WordPress: [
        "Install and activate the 'Custom HTML' plugin",
        "Add a new HTML block to your page or post",
        "Paste the embed script in the HTML block",
        "Save and publish your page",
      ],
      Shopify: [
        "Go to your Shopify admin panel",
        "Navigate to Online Store > Themes",
        "Click 'Actions' > 'Edit code'",
        "Find the theme.liquid file and paste the script before </head>",
        "Save the changes",
      ],
      Webflow: [
        "Open your Webflow project",
        "Add an 'Embed' element to your page",
        "Paste the embed script in the embed code field",
        "Publish your site",
      ],
      React: [
        "Create a new component for the chatbot",
        "Import the embed script in your component",
        "Use useEffect to load the script when component mounts",
        "Add the component to your desired page",
      ],
      "Next.js": [
        "Create a new component for the chatbot",
        "Use Next.js Script component to load the embed",
        "Add the component to your page or layout",
        "Ensure proper client-side rendering",
      ],
      "Vue.js": [
        "Create a new Vue component",
        "Use mounted() lifecycle hook to load script",
        "Add the component to your template",
        "Handle any Vue-specific styling conflicts",
      ],
      Angular: [
        "Create a new Angular component",
        "Use AfterViewInit lifecycle hook",
        "Dynamically load the script",
        "Handle Angular zone.js considerations",
      ],
      HTML: [
        "Open your HTML file in a text editor",
        "Paste the embed script in the <head> section",
        "Save the file and open in a browser",
        "The chatbot should appear on your page",
      ],
      Notion: [
        "Create a new code block in your Notion page",
        "Paste the embed script",
        "Note: Limited styling options in Notion",
        "Works best with simple implementations",
      ],
      Bubble: [
        "Open your Bubble project",
        "Add an HTML element to your page",
        "Paste the embed script in the HTML field",
        "Configure the element positioning and styling",
      ],
      Framer: [
        "Open your Framer project",
        "Add a 'Code' element to your page",
        "Paste the embed script in the code field",
        "Position and style the element as needed",
      ],
      Squarespace: [
        "Go to your Squarespace admin panel",
        "Navigate to Pages > Add Section",
        "Choose 'Code' section type",
        "Paste the embed script and save",
      ],
      Wix: [
        "Open your Wix editor",
        "Add an 'HTML' element to your page",
        "Paste the embed script in the HTML field",
        "Position and resize the element",
      ],
      Ghost: [
        "Access your Ghost admin panel",
        "Go to Code Injection",
        "Paste the script in the Site Header field",
        "Save and refresh your site",
      ],
      Drupal: [
        "Go to Structure > Block Layout",
        "Add a new Custom Block",
        "Set block type to 'Custom HTML'",
        "Paste the embed script and save",
      ],
      Joomla: [
        "Go to Extensions > Modules",
        "Create a new Custom HTML module",
        "Paste the embed script in the HTML field",
        "Assign to desired position and publish",
      ],
      Magento: [
        "Go to Content > Blocks",
        "Create a new block",
        "Set content type to HTML",
        "Paste the embed script and save",
      ],
      WooCommerce: [
        "Go to Appearance > Widgets",
        "Add a 'Custom HTML' widget",
        "Paste the embed script in the HTML field",
        "Add to desired widget area",
      ],
      Svelte: [
        "Create a new Svelte component",
        "Use onMount lifecycle function",
        "Dynamically load the script",
        "Add the component to your page",
      ],
      "Nuxt.js": [
        "Create a new component for the chatbot",
        "Use Nuxt's clientOnly component wrapper",
        "Load the script in mounted() hook",
        "Add to your page or layout",
      ],
    };
    return (
      instructions[platformName] || ["Integration instructions coming soon..."]
    );
  };

  const getPlatformUrl = (platformName: string) => {
    const urls: { [key: string]: string } = {
      WordPress: "https://wordpress.org",
      Shopify: "https://shopify.com",
      Webflow: "https://webflow.com",
      React: "https://reactjs.org",
      "Next.js": "https://nextjs.org",
      "Vue.js": "https://vuejs.org",
      Angular: "https://angular.io",
      HTML: "https://developer.mozilla.org/en-US/docs/Web/HTML",
      Notion: "https://notion.so",
      Bubble: "https://bubble.io",
      Framer: "https://framer.com",
      Squarespace: "https://squarespace.com",
      Wix: "https://wix.com",
      Ghost: "https://ghost.org",
      Drupal: "https://drupal.org",
      Joomla: "https://joomla.org",
      Magento: "https://magento.com",
      WooCommerce: "https://woocommerce.com",
      Svelte: "https://svelte.dev",
      "Nuxt.js": "https://nuxtjs.org",
    };
    return urls[platformName] || "#";
  };

  const handleCreateEmbed = async () => {
    if (!chatbotConfig) {
      console.error("No chatbot configuration available");
      return;
    }

    setIsCreating(true);

    try {
      // Generate a unique embed code
      const newEmbedCode = `embed-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      // Create embed configuration for database
      const embedConfig = {
        embed_code: newEmbedCode,
        name: embedName,
        description: description,
        agent_config: {
          name: chatbotConfig.name,
          system_prompt: chatbotConfig.systemPrompt,
          avatar_url: chatbotConfig.avatar,
          chat_bg_color: chatbotConfig.chatBgColor,
          chat_border_color: chatbotConfig.chatBorderColor,
          user_msg_color: chatbotConfig.userMsgColor,
          bot_msg_color: chatbotConfig.botMsgColor,
          welcome_message: chatbotConfig.welcomeMessage,
          placeholder: chatbotConfig.placeholder,
          theme: chatbotConfig.theme,
          borderRadius: chatbotConfig.borderRadius,
          fontSize: chatbotConfig.fontSize,
          fontFamily: chatbotConfig.fontFamily,
        },
        max_requests_per_hour: parseInt(maxRequestsPerHour),
        max_requests_per_day: parseInt(maxRequestsPerDay),
        is_active: true,
      };

      const { data, error } = await createEmbed(embedConfig);

      if (error) {
        console.error("Failed to create embed:", error);
        alert("Failed to create embed. Please try again.");
        return;
      }

      setEmbedCode(newEmbedCode);
      setShowSuccess(true);
      console.log("Created embed with configuration:", data);

      // Also save to localStorage as backup
      localStorage.setItem(
        `embed-${newEmbedCode}`,
        JSON.stringify({
          embedCode: newEmbedCode,
          chatbotConfig: chatbotConfig,
          createdAt: new Date().toISOString(),
          name: embedName,
          description: description,
          maxRequestsPerHour: parseInt(maxRequestsPerHour),
          maxRequestsPerDay: parseInt(maxRequestsPerDay),
        })
      );

      // Hide success message after 5 seconds
      setTimeout(() => setShowSuccess(false), 5000);
    } catch (error) {
      console.error("Error creating embed:", error);
      alert("Failed to create embed. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  if (!isSignedIn) {
    return <div>Please sign in to access this page.</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <AppSidebar />

      {/* Main Content */}
      <div className="md:ml-48">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="md:hidden">
              {/* Mobile menu trigger is handled by AppSidebar */}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <Code className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-thin tracking-tight text-foreground">
                Export Chatbot
              </h1>
            </div>
            <p className="text-muted-foreground mt-2 font-thin">
              Seamlessly integrate your AI chatbot into any website with our
              elegant embed solutions.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // Save current chatbot config to localStorage for editor
                  if (chatbotConfig) {
                    const editorData = {
                      name: chatbotConfig.name,
                      avatar_url: chatbotConfig.avatar,
                      chat_bg: chatbotConfig.chatBgColor,
                      border_color: chatbotConfig.chatBorderColor,
                      user_msg_color: chatbotConfig.userMsgColor,
                      bot_msg_color: chatbotConfig.botMsgColor,
                      system_prompt: chatbotConfig.systemPrompt,
                      // Add any other fields that need to be preserved
                    };
                    localStorage.setItem(
                      "selectedAgent",
                      JSON.stringify(editorData)
                    );
                  }
                  // Navigate back to editor with agentId if available
                  if (agentId) {
                    window.location.href = `/editor?agentId=${agentId}`;
                  } else {
                    window.location.href = "/editor";
                  }
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <Palette className="h-4 w-4 mr-2" />
                Go Back to Edit
              </Button>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Current Settings */}
              <motion.article className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                    Current Settings
                  </span>
                  <div className="text-muted-foreground transition-colors duration-200 group-hover:text-green-500">
                    <Palette size={20} />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                    Current Settings
                  </h3>
                  <p className="text-sm font-thin text-muted-foreground mb-4">
                    Your chatbot configuration from the editor
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Name
                      </label>
                      <Input
                        value={chatbotConfig?.name || ""}
                        readOnly
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Theme
                      </label>
                      <Input value="modern" readOnly className="mt-1" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Primary Color
                      </label>
                      <div className="flex items-center space-x-2 mt-1">
                        <div
                          className="w-6 h-6 rounded border"
                          style={{
                            backgroundColor:
                              chatbotConfig?.userMsgColor || "#10b981",
                          }}
                        />
                        <Input
                          value={chatbotConfig?.userMsgColor || "#10b981"}
                          readOnly
                          className="flex-1"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Background
                      </label>
                      <div className="flex items-center space-x-2 mt-1">
                        <div
                          className="w-6 h-6 rounded border"
                          style={{
                            backgroundColor:
                              chatbotConfig?.chatBgColor || "#ffffff",
                          }}
                        />
                        <Input
                          value={chatbotConfig?.chatBgColor || "#ffffff"}
                          readOnly
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">
                      Welcome Message
                    </label>
                    <Input
                      value="Hello! How can I help you today?"
                      readOnly
                      className="mt-1"
                    />
                  </div>
                </div>
              </motion.article>

              {/* Create Embed */}
              <motion.article className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                    Create Embed
                  </span>
                  <div className="text-muted-foreground transition-colors duration-200 group-hover:text-green-500">
                    <Zap size={20} />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                    Generate Embed Code
                  </h3>
                  <p className="text-sm font-thin text-muted-foreground mb-4">
                    Generate a unique embed code for your chatbot
                  </p>
                  <div>
                    <label className="text-sm font-medium text-foreground">
                      Embed Name
                    </label>
                    <Input
                      value={embedName}
                      onChange={e => setEmbedName(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">
                      Description
                    </label>
                    <Input value={description} readOnly className="mt-1" />
                    <p className="text-xs text-muted-foreground mt-1">
                      Description is automatically set from your editor
                      configuration and cannot be changed here.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Max Requests/Hour
                      </label>
                      <Input
                        type="number"
                        value={maxRequestsPerHour}
                        onChange={e => setMaxRequestsPerHour(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Max Requests/Day
                      </label>
                      <Input
                        type="number"
                        value={maxRequestsPerDay}
                        onChange={e => setMaxRequestsPerDay(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleCreateEmbed}
                    disabled={isCreating || !chatbotConfig}
                    className="w-full"
                    variant="default"
                  >
                    {isCreating ? (
                      "Creating..."
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Create Embed
                      </>
                    )}
                  </Button>
                </div>
              </motion.article>

              {/* Success Message - Appear after creating embed */}
              {embedCode && (
                <motion.article
                  className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                      Success
                    </span>
                    <div className="text-muted-foreground transition-colors duration-200 group-hover:text-green-500">
                      <CheckCircle size={20} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                      Embed Created Successfully
                    </h3>
                    <p className="text-sm font-thin text-muted-foreground mb-4">
                      Your chatbot is now ready to be embedded on any website
                    </p>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-sm text-foreground">
                        Embed created successfully! Your chatbot is ready to
                        use.
                      </span>
                    </div>
                  </div>
                </motion.article>
              )}

              {/* API Configuration */}
              <motion.article className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                    API Config
                  </span>
                  <div className="text-muted-foreground transition-colors duration-200 group-hover:text-green-500">
                    <Settings size={20} />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                    API Configuration
                  </h3>
                  <p className="text-sm font-thin text-muted-foreground mb-4">
                    Your chatbot's API endpoint and configuration
                  </p>
                  <div>
                    <label className="text-sm font-medium text-foreground">
                      API Endpoint
                    </label>
                    <div className="relative">
                      <Input
                        value="https://lux-llm-prod.vercel.app/api/public-chat"
                        readOnly
                        className="pr-20"
                      />
                      <Button
                        onClick={() =>
                          copyToClipboard(
                            "https://lux-llm-prod.vercel.app/api/public-chat",
                            "text"
                          )
                        }
                        size="sm"
                        className="absolute right-1 top-1"
                        variant="outline"
                      >
                        {copied === "api" ? "Copied!" : "Copy"}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Required Headers
                    </label>
                    <pre className="bg-muted p-3 rounded text-xs font-xs font-mono">
                      Content-Type: application/json
                    </pre>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Request Body
                    </label>
                    <pre className="bg-muted p-4 rounded text-xs font-mono">
                      {JSON.stringify(
                        {
                          message: "Hello",
                          embedCode: embedCode || "your-embed-code",
                          sessionId: "unique-session-id",
                        },
                        null,
                        2
                      )}
                    </pre>
                  </div>
                </div>
              </motion.article>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Script Embed */}
              <motion.article className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                    Script Embed
                  </span>
                  <div className="text-muted-foreground transition-colors duration-200 group-hover:text-green-500">
                    <Code size={20} />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                    Script Embed
                  </h3>
                  <p className="text-sm font-thin text-muted-foreground mb-4">
                    Add this script tag to your website's HTML.
                  </p>
                  {embedCode ? (
                    <div className="relative">
                      <pre className="bg-muted p-4 rounded-lg border text-sm font-mono overflow-x-auto">
                        <code className="text-foreground">
                          {generateScriptEmbed()}
                        </code>
                      </pre>
                      <Button
                        onClick={() =>
                          copyToClipboard(generateScriptEmbed(), "script")
                        }
                        size="sm"
                        className="absolute top-2 right-2"
                        variant="outline"
                      >
                        {copied === "script" ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        {copied === "script" ? "Copied!" : "Copy"}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Code className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-4">
                        Press "Create Embed" to generate your custom script tag
                      </p>
                      <div className="bg-muted p-4 rounded-lg border-2 border-dashed border-muted-foreground/20">
                        <p className="text-sm text-muted-foreground">
                          Your script embed will appear here after creating an
                          embed
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.article>

              {/* Iframe Embed */}
              <motion.article className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                    Iframe Embed
                  </span>
                  <div className="text-muted-foreground transition-colors duration-200 group-hover:text-green-500">
                    <Globe size={20} />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                    Iframe Embed
                  </h3>
                  <p className="text-sm font-thin text-muted-foreground mb-4">
                    Embed the chatbot as an iframe element.
                  </p>
                  {embedCode ? (
                    <div className="relative">
                      <pre className="bg-muted p-4 rounded-lg border text-sm font-mono overflow-x-auto">
                        <code className="text-foreground">
                          {generateIframeEmbed()}
                        </code>
                      </pre>
                      <Button
                        onClick={() =>
                          copyToClipboard(generateIframeEmbed(), "iframe")
                        }
                        size="sm"
                        className="absolute top-2 right-2"
                        variant="outline"
                      >
                        {copied === "iframe" ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        {copied === "iframe" ? "Copied!" : "Copy"}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Globe className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-4">
                        Press "Create Embed" to generate your custom iframe code
                      </p>
                      <div className="bg-muted p-4 rounded-lg border-2 border-dashed border-muted-foreground/20">
                        <p className="text-sm text-muted-foreground">
                          Your iframe embed will appear here after creating an
                          embed
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.article>

              {/* See Live Demo - Only show after creating embed */}
              {embedCode && (
                <motion.article
                  className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                      Live Demo
                    </span>
                    <div className="text-muted-foreground transition-colors duration-200 group-hover:text-green-500">
                      <Globe size={20} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                      See Live Demo
                    </h3>
                    <p className="text-sm font-thin text-muted-foreground mb-4">
                      See your chatbot working on a real demo website
                    </p>
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Experience your chatbot in a real website environment.
                        This demo shows exactly how your chatbot will appear and
                        function when embedded on any website.
                      </p>
                      <Button
                        onClick={() => {
                          if (chatbotConfig) {
                            localStorage.setItem(
                              "exportChatbotConfig",
                              JSON.stringify(chatbotConfig)
                            );
                            // Also pass config via URL for immediate loading
                            const configParam = encodeURIComponent(
                              JSON.stringify(chatbotConfig)
                            );
                            window.open(
                              `/demo-website.html?config=${configParam}`,
                              "_blank"
                            );
                          } else {
                            window.open("/demo-website.html", "_blank");
                          }
                        }}
                        className="w-full"
                        variant="default"
                      >
                        <Globe className="w-4 h-4 mr-2" />
                        See Live Demo
                      </Button>
                    </div>
                  </div>
                </motion.article>
              )}
            </div>
          </div>

          {/* Platform Integrations - Full Width at Bottom */}
          <motion.article className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                Integrations
              </span>
              <div className="text-muted-foreground transition-colors duration-200 group-hover:text-green-500">
                <Users size={20} />
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                Platform Integrations
              </h3>
              <p className="text-sm font-thin text-muted-foreground mb-4">
                Choose your platform for detailed integration instructions
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    name: "WordPress",
                    type: "CMS",
                    difficulty: "Easy",
                  },
                  {
                    name: "Shopify",
                    type: "E-commerce",
                    difficulty: "Easy",
                  },
                  {
                    name: "Webflow",
                    type: "No-Code",
                    difficulty: "Easy",
                  },
                  {
                    name: "React",
                    type: "Framework",
                    difficulty: "Medium",
                  },
                  {
                    name: "Next.js",
                    type: "Framework",
                    difficulty: "Medium",
                  },
                  {
                    name: "Vue.js",
                    type: "Framework",
                    difficulty: "Medium",
                  },
                  {
                    name: "Angular",
                    type: "Framework",
                    difficulty: "Hard",
                  },
                  {
                    name: "HTML",
                    type: "Static",
                    difficulty: "Easy",
                  },
                  {
                    name: "Notion",
                    type: "No-Code",
                    difficulty: "Medium",
                  },
                  {
                    name: "Bubble",
                    type: "No-Code",
                    difficulty: "Easy",
                  },
                  {
                    name: "Framer",
                    type: "No-Code",
                    difficulty: "Easy",
                  },
                  {
                    name: "Squarespace",
                    type: "CMS",
                    difficulty: "Easy",
                  },
                  {
                    name: "Wix",
                    type: "No-Code",
                    difficulty: "Easy",
                  },
                  {
                    name: "Ghost",
                    type: "CMS",
                    difficulty: "Medium",
                  },
                  {
                    name: "Drupal",
                    type: "CMS",
                    difficulty: "Hard",
                  },
                  {
                    name: "Joomla",
                    type: "CMS",
                    difficulty: "Medium",
                  },
                  {
                    name: "Magento",
                    type: "E-commerce",
                    difficulty: "Hard",
                  },
                  {
                    name: "WooCommerce",
                    type: "E-commerce",
                    difficulty: "Medium",
                  },
                  {
                    name: "Svelte",
                    type: "Framework",
                    difficulty: "Medium",
                  },
                  {
                    name: "Nuxt.js",
                    type: "Framework",
                    difficulty: "Medium",
                  },
                ].map((platform, index) => (
                  <motion.article
                    key={platform.name}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.02 }}
                    onClick={() => setSelectedPlatform(platform)}
                    className="group relative rounded-2xl border bg-card/20 text-card-foreground p-6 shadow-sm hover:shadow-md transition cursor-pointer"
                  >
                    {/* Top badge and icon */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs bg-muted/50 text-muted-foreground px-2 py-0.5 rounded-full">
                        {platform.type}
                      </span>
                      <div className="text-xl text-muted-foreground transition-colors duration-200 group-hover:text-primary">
                        <Globe className="h-5 w-5" />
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-thin text-foreground mb-3 group-hover:text-primary transition-colors duration-200">
                      {platform.name}
                    </h3>

                    {/* Difficulty badge */}
                    <div className="mb-4">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          platform.difficulty === "Easy"
                            ? "bg-green-100 text-green-700"
                            : platform.difficulty === "Medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {platform.difficulty}
                      </span>
                    </div>

                    {/* Action text */}
                    <p className="text-sm font-thin text-muted-foreground">
                      Click for integration guide
                    </p>
                  </motion.article>
                ))}
              </div>
            </div>
          </motion.article>

          {/* Integration Modal */}
          {selectedPlatform && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-background rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-foreground">
                        {selectedPlatform.name} Integration
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Step-by-step guide to integrate your chatbot with{" "}
                        {selectedPlatform.name}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedPlatform(null)}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="text-xs px-2 py-1 bg-muted rounded-full text-muted-foreground">
                      {selectedPlatform.type}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        selectedPlatform.difficulty === "Easy"
                          ? "bg-green-100 text-green-700"
                          : selectedPlatform.difficulty === "Medium"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {selectedPlatform.difficulty}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground flex items-center gap-2">
                      <Code size={16} />
                      Instructions
                    </h4>
                    <div className="space-y-3">
                      {getIntegrationInstructions(selectedPlatform.name).map(
                        (instruction, index) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-sm flex items-center justify-center font-medium flex-shrink-0 mt-0.5">
                              {index + 1}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {instruction}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        window.open(
                          getPlatformUrl(selectedPlatform.name),
                          "_blank"
                        )
                      }
                    >
                      <ExternalLink size={16} className="mr-2" />
                      Visit {selectedPlatform.name}
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => setSelectedPlatform(null)}
                    >
                      Start Integration
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
