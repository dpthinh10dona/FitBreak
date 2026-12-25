import httpx
import jwt
from app.core.database import service_client, supabase
from supabase_auth.errors import AuthApiError
from fastapi import Request, HTTPException, status



def get_current_user(request: Request):
    token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Thiếu token xác thực"
        )

    try:
        user_response = supabase.auth.get_user(token)
        if not user_response or not user_response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token không hợp lệ hoặc đã bị vô hiệu hóa"
            )
        # Only read claims from the exact token accepted by Supabase above.
        claims = jwt.decode(token, options={"verify_signature": False})
        uid = str(user_response.user.id)
        if request.headers.get("x-fitbreak-user", uid) != uid:
            raise HTTPException(409, "account_changed")
        sid = claims.get("session_id")
        if not sid or claims.get("sub") != uid or not user_response.user.email_confirmed_at:
            raise HTTPException(401, "verification_required")
        state = service_client().rpc("fitbreak_session", {"p_user": uid, "p_session": sid}).execute().data
        if not state:
            raise HTTPException(401, "expired")
        state.update(session_id=sid, aal=claims.get("aal", "aal1"))
        if state["mfa"] and state["aal"] != "aal2" and request.url.path not in {
            "/session/me", "/session/mfa/verify"
        }:
            raise HTTPException(403, "mfa_required")
        request.state.audit_user = uid
        return {
            "state": state,
            "user" : user_response.user.model_dump(),
            "token" : token
        }
    except HTTPException:
        raise
    except AuthApiError as exc:
        if not 400 <= (exc.status or 0) < 500 or exc.status == 429:
            raise HTTPException(status_code=503, detail="Dịch vụ xác thực tạm thời không khả dụng.") from exc
        raise HTTPException(status_code=401, detail="Token không hợp lệ hoặc đã hết hạn.") from exc
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="Dịch vụ xác thực phản hồi quá chậm.") from exc
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Dịch vụ xác thực tạm thời không khả dụng.") from exc
