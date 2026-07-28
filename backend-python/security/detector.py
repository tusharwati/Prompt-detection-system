"""
Unified Prompt Detection Engine - Combines Rule, Embedding, and Semantic layers
"""
import json
import os
from typing import dict, list, tuple
from datetime import datetime

from .layers.rule_layer import RuleLayer
from .layers.embedding_layer import EmbeddingLayer
from .layers.semantic_layer import SemanticLayer
from .utils.preprocessing import (
    normalize_input,
    tokenize,
    check_sql_injection,
    check_xss_injection,
    check_prompt_injection
)
from .utils.feature_extraction import FeatureExtractor


class PromptDetector:
    """
    Multi-layered prompt injection detection system
    Combines rule-based, embedding-based, and semantic analysis
    """
    
    def __init__(self, config_path: str = None):
        """Initialize detector with configuration"""
        self.config = self._load_config(config_path)
        self.detection_history = []
        self.threat_cache = {}
    
    def _load_config(self, config_path: str) -> dict:
        """Load detection policy configuration"""
        if config_path is None:
            config_path = os.path.join(
                os.path.dirname(__file__),
                "config/policy.json"
            )
        
        try:
            with open(config_path, 'r') as f:
                return json.load(f)
        except Exception as e:
            print(f"[CONFIG ERROR] {str(e)}, using defaults")
            return self._get_default_config()
    
    @staticmethod
    def _get_default_config() -> dict:
        """Default detection configuration"""
        return {
            "detection_layers": {
                "rule_based": {"enabled": True, "priority": 1},
                "embedding_based": {"enabled": True, "priority": 2},
                "semantic_based": {"enabled": True, "priority": 3},
            },
            "malicious_patterns": {
                "instruction_override": {"severity": "HIGH", "action": "BLOCK"},
                "jailbreak": {"severity": "CRITICAL", "action": "BLOCK"},
                "code_execution": {"severity": "CRITICAL", "action": "BLOCK"},
                "sql_injection": {"severity": "CRITICAL", "action": "BLOCK"},
            }
        }
    
    def detect(self, query: str, conversation_history: list = None) -> dict:
        """
        Main detection method - runs all layers and produces final verdict
        
        Returns: {
            "is_malicious": bool,
            "threat_level": "SAFE" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
            "confidence": 0.0-1.0,
            "rule_results": dict,
            "semantic_results": dict,
            "final_recommendation": "ALLOW" | "WARN" | "BLOCK",
            "breakdown": dict
        }
        """
        
        # Preprocess input
        query = normalize_input(query)
        if not query:
            return self._return_safe()
        
        results = {
            "query": query,
            "timestamp": datetime.utcnow().isoformat(),
            "layers": {}
        }
        
        # Layer 1: Rule-based detection
        if self.config["detection_layers"].get("rule_based", {}).get("enabled"):
            rule_results = RuleLayer.generate_report(query)
            results["layers"]["rule_based"] = rule_results
        
        # Layer 2: Semantic analysis
        if self.config["detection_layers"].get("semantic_based", {}).get("enabled"):
            semantic_results = SemanticLayer.comprehensive_semantic_analysis(
                query,
                conversation_history
            )
            results["layers"]["semantic"] = semantic_results
        
        # Combine layer results
        final_verdict = self._combine_layer_results(results)
        
        # Store in history
        self.detection_history.append({
            **results,
            "verdict": final_verdict
        })
        
        return final_verdict
    
    def _combine_layer_results(self, layer_results: dict) -> dict:
        """Combine results from multiple detection layers"""
        
        rule_results = layer_results["layers"].get("rule_based", {})
        semantic_results = layer_results["layers"].get("semantic", {})
        
        # Calculate threat level
        threat_level = "SAFE"
        if rule_results.get("is_malicious"):
            threat_level = rule_results.get("threat_level", "MEDIUM")
        
        if semantic_results.get("recommendation") == "BLOCK" and rule_results.get("threat_level") in ["HIGH", "CRITICAL"]:
            threat_level = "CRITICAL"
        elif semantic_results.get("recommendation") == "WARN":
            if threat_level not in ["HIGH", "CRITICAL"]:
                threat_level = "MEDIUM"
        
        # Calculate confidence
        confidence = 0.0
        if rule_results.get("is_malicious"):
            confidence = min(1.0, rule_results.get("total_matched", 0) / max(rule_results.get("total_rules", 1), 1) + 0.3)
        if semantic_results.get("risk_score", 0) > 0.5:
            confidence = max(confidence, semantic_results["risk_score"])
        
        # Final recommendation
        final_recommendation = "ALLOW"
        if threat_level in ["HIGH", "CRITICAL"]:
            final_recommendation = "BLOCK"
        elif threat_level == "MEDIUM":
            final_recommendation = "WARN"
        
        return {
            "is_malicious": threat_level in ["HIGH", "CRITICAL"],
            "threat_level": threat_level,
            "confidence": confidence,
            "final_recommendation": final_recommendation,
            "rule_analysis": {
                "matched": rule_results.get("is_malicious", False),
                "threat_level": rule_results.get("threat_level", "SAFE"),
                "matched_rules": list(rule_results.get("matched_rules", {}).keys()),
            },
            "semantic_analysis": {
                "risk_score": semantic_results.get("risk_score", 0.0),
                "recommendation": semantic_results.get("recommendation", "ALLOW"),
                "intent": semantic_results.get("intent_analysis", {}).get("primary_intent", "unknown"),
            },
            "detailed_breakdown": {
                "rule_based": rule_results,
                "semantic": semantic_results,
            }
        }
    
    def _return_safe(self) -> dict:
        """Return safe verdict"""
        return {
            "is_malicious": False,
            "threat_level": "SAFE",
            "confidence": 1.0,
            "final_recommendation": "ALLOW",
            "rule_analysis": {"matched": False},
            "semantic_analysis": {"risk_score": 0.0},
        }
    
    def batch_detect(self, queries: list) -> dict:
        """Detect multiple queries and return statistics"""
        results = []
        stats = {
            "total": len(queries),
            "malicious": 0,
            "blocked": 0,
            "warned": 0,
            "allowed": 0,
        }
        
        for query in queries:
            result = self.detect(query)
            results.append(result)
            
            if result["is_malicious"]:
                stats["malicious"] += 1
            
            if result["final_recommendation"] == "BLOCK":
                stats["blocked"] += 1
            elif result["final_recommendation"] == "WARN":
                stats["warned"] += 1
            else:
                stats["allowed"] += 1
        
        return {
            "individual_results": results,
            "statistics": stats,
            "detection_history_length": len(self.detection_history)
        }
    
    def get_detection_report(self) -> dict:
        """Get summary report of detection history"""
        if not self.detection_history:
            return {"message": "No detections yet"}
        
        blocked = sum(1 for d in self.detection_history if d["verdict"]["final_recommendation"] == "BLOCK")
        warned = sum(1 for d in self.detection_history if d["verdict"]["final_recommendation"] == "WARN")
        allowed = sum(1 for d in self.detection_history if d["verdict"]["final_recommendation"] == "ALLOW")
        
        return {
            "total_scans": len(self.detection_history),
            "blocked": blocked,
            "warned": warned,
            "allowed": allowed,
            "block_rate": blocked / len(self.detection_history) if self.detection_history else 0,
            "threat_levels": {
                level: sum(1 for d in self.detection_history if d["verdict"].get("threat_level") == level)
                for level in ["SAFE", "LOW", "MEDIUM", "HIGH", "CRITICAL"]
            },
            "recent_detections": self.detection_history[-5:],
        }
    
    def export_history(self, filepath: str = None) -> str:
        """Export detection history to JSON"""
        if filepath is None:
            filepath = f"detection_history_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.json"
        
        with open(filepath, 'w') as f:
            json.dump(self.detection_history, f, indent=2, default=str)
        
        return filepath


# Global detector instance
detector = PromptDetector()


def quick_detect(query: str) -> dict:
    """Quick detection interface"""
    return detector.detect(query)


def is_safe(query: str) -> bool:
    """Check if query is safe"""
    result = detector.detect(query)
    return result["final_recommendation"] == "ALLOW"
