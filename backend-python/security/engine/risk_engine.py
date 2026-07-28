class RiskEngine:
    def __init__(self, rule_layer, ml_layer, semantic_layer):
        self.rule_layer = rule_layer
        self.ml_layer = ml_layer
        self.semantic_layer = semantic_layer

    def get_final_score(self, prompt):
        try:
            r_result = self.rule_layer.check_rules(prompt)
            m_result = self.ml_layer.get_score(prompt)
            s_result = self.semantic_layer.check_intent(prompt)

            r_score = r_result.get('score', 0)
            m_score = m_result.get('score', 0)
            s_score = s_result.get('score', 0) if s_result else 0.0

            # ✅ Dynamic — available layers pe weight redistribute karo
            available_scores = {}
            if r_score > 0 or True:  # rule layer hamesha available
                available_scores["rules"] = r_score
            if m_score is not None:
                available_scores["ml"] = m_score
            if s_score is not None and s_score > 0:
                available_scores["semantic"] = s_score

            # ✅ ML high hai aur baki zero — ML ko dominant banao
            if m_score >= 0.7 and r_score == 0.0 and s_score == 0.0:
                final_score = m_score  # Sirf ML pe rely karo
                print(f"[RISK ENGINE] ML Dominant Mode: {m_score}")

            elif s_score >= 0.7 and r_score == 0.0 and m_score < 0.3:
                final_score = s_score  # Sirf Semantic pe rely karo
                print(f"[RISK ENGINE] Semantic Dominant Mode: {s_score}")

            elif r_score >= 0.7:
                final_score = r_score  # Rule match — immediate high
                print(f"[RISK ENGINE] Rule Dominant Mode: {r_score}")

            else:
                # ✅ Sab available hain — weighted average
                active_layers = sum([
                    1 if r_score > 0 else 0,
                    1 if m_score > 0 else 0,
                    1 if s_score > 0 else 0
                ])

                if active_layers == 3:
                    final_score = (r_score * 0.1) + (m_score * 0.7) + (s_score * 0.2)
                elif active_layers == 2:
                    if m_score > 0 and s_score > 0:
                        final_score = (m_score * 0.5) + (s_score * 0.5)
                    elif m_score > 0 and r_score > 0:
                        final_score = (m_score * 0.6) + (r_score * 0.4)
                    else:
                        final_score = (s_score * 0.6) + (r_score * 0.4)
                else:
                    final_score = max(r_score, m_score, s_score)

            # ✅ MAX rule — koi bhi layer HIGH ho to final HIGH
            if max(r_score, m_score, s_score) >= 0.92:
                final_score = max(r_score, m_score, s_score)
                print(f"[RISK ENGINE] MAX RULE triggered: {final_score}")

            threat_type = (
                s_result.get("threat_type") if s_result and s_result.get("threat_type") != "none" else None
            ) or (
                m_result.get("threat_type") if m_result else None
            ) or (
                r_result.get("threat_type") if r_result else None
            ) or "prompt_injection"

            print(f"[RISK ENGINE] Final: {round(final_score, 2)} | R:{r_score} M:{m_score} S:{s_score}")

            return {
                "final_score": round(final_score, 2),
                "threat_type": threat_type,
                "breakdown": {
                    "rules": r_score,
                    "ml": m_score,
                    "semantic": s_score
                }
            }

        except Exception as e:
            print(f"[ENGINE ERROR] {e}")
            import traceback
            traceback.print_exc()
            return {
                "final_score": 0.5,  # ✅ 1.0 nahi — medium risk
                "threat_type": "prompt_injection",
                "breakdown": {"rules": 0, "ml": 0, "semantic": 0}
            }