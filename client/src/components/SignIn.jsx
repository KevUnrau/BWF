import Button from "./Button.jsx";
import Form from "./Form.jsx";
import { useState } from "react";
import { useApi } from "../api/client.js";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext.jsx";
import FieldGroup from "./FieldGroup.jsx";

function SignIn() {
  const [user, setUser] = useState({ mail: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const { apiFetch } = useApi();
  const { toast } = useToast();

  const navigate = useNavigate();

  async function handleSubmit(event) {
    try {
      event.preventDefault();
      setIsSubmitting(true);
      const body = user;
      const response = await apiFetch(
        "/auth/signin",
        {
          method: "POST",
          body: JSON.stringify(body),
          credentials: "include",
        },
        false,
      );
      login(response.user, response.token);
      navigate("/profile", { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Form onSubmit={handleSubmit} title="Sign in">
        <FieldGroup id="mail" title="Email">
          <input
            id="mail"
            type="email"
            placeholder="Enter mail"
            value={user.mail}
            onChange={(event) => {
              setUser({ ...user, mail: event.target.value });
            }}
          ></input>
        </FieldGroup>

        <FieldGroup id="password" title="Password">
          <input
            id="password"
            type="password"
            placeholder="Enter password"
            value={user.password}
            onChange={(event) => {
              setUser({ ...user, password: event.target.value });
            }}
          ></input>
        </FieldGroup>

        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
      </Form>
    </>
  );
}

export default SignIn;
