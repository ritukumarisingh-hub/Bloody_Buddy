import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getCurrentUser, updateCurrentUser } from "../services/userService";
import { getUserActiveRequests, getUserDonations, getUserRequests } from "../services/requestService";

const emptyProfile = {
  name: "",
  email: "",
  phone: "",
  blood_group: "",
  date_of_birth: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

const bloodGroups = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];

const profileTabs = [
  { id: "my-profile", label: "My profile", path: "/profile", number: "01" },
  { id: "active-requests", label: "Active requests", path: "/profile/active-requests", number: "02" },
  { id: "my-requests", label: "My requests", path: "/profile/my-requests", number: "03" },
  { id: "my-donations", label: "My donations", path: "/profile/my-donations", number: "04" },
];

const getDateInputValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString();
};

const getRequestArea = (request) => [request.city, request.state].filter(Boolean).join(", ") || "Location unavailable";

const getInitials = (name = "") => name
  .trim()
  .split(/\s+/)
  .slice(0, 2)
  .map((part) => part[0])
  .join("")
  .toUpperCase() || "BB";

const Profile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(emptyProfile);
  const [formValues, setFormValues] = useState(emptyProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState("success");
  const [myRequests, setMyRequests] = useState([]);
  const [activeRequests, setActiveRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const currentPath = location.pathname.replace(/\/+$/, "") || "/profile";
  const activeTab = profileTabs.find((tab) => tab.path === currentPath) || profileTabs[0];

  useEffect(() => {
    let isMounted = true;
    if (!localStorage.getItem("token")) {
      navigate("/login", { replace: true });
      return () => { isMounted = false; };
    }

    const loadProfile = async() => {
      try {
        const user = await getCurrentUser();
        if (!isMounted) return;
        const values = {
          ...emptyProfile,
          ...user,
          date_of_birth: getDateInputValue(user.date_of_birth),
        };
        console.log("user",values);
        setProfile(values);
        setFormValues(values);
      } catch (error) {
        if (!isMounted) return;
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        setStatus(error.response?.data?.message || "We couldn’t load your profile. Please try again.");
        setStatusType("error");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadProfile();
    return () => { isMounted = false; };
  }, [navigate]);

  useEffect(() => {
    if (activeTab.id !== "active-requests" && activeTab.id !== "my-requests" && activeTab.id !== "my-donations") return undefined;
    let isMounted = true;

    const loadActivity = async () => {
      setActivityLoading(true);
      setActivityError("");
      try {
        const records = activeTab.id === "active-requests"
          ? await getUserActiveRequests()
          : activeTab.id === "my-requests"
            ? await getUserRequests()
            : await getUserDonations();
        if (!isMounted) return;
        if (!Array.isArray(records)) throw new Error("The server returned an invalid activity list.");
        if (activeTab.id === "active-requests") setActiveRequests(records);
        else if (activeTab.id === "my-requests") setMyRequests(records);
        else setDonations(records);
      } catch (error) {
        if (!isMounted) return;
        setActivityError(error.response?.data?.message || error.message || "We couldn’t load this activity. Please try again.");
      } finally {
        if (isMounted) setActivityLoading(false);
      }
    };

    loadActivity();
    return () => { isMounted = false; };
  }, [activeTab.id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((current) => ({ ...current, [name]: value }));
    setStatus("");
  };

  const handleEdit = () => {
    setFormValues(profile);
    setStatus("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormValues(profile);
    setStatus("");
    setIsEditing(false);
  };

  const handleSave = async(event) => {
    event.preventDefault();
    setStatus("");
    setIsSaving(true);

    const formData = new FormData(event.currentTarget);
    const updates = Object.fromEntries(formData.entries());

    try {
      const updatedUser = await updateCurrentUser(updates);
      const values = {
        ...emptyProfile,
        ...updatedUser,
        date_of_birth: getDateInputValue(updatedUser.date_of_birth),
      };
      setProfile(values);
      setFormValues(values);
      setIsEditing(false);
      setStatus("Your profile has been updated.");
      setStatusType("success");
    } catch (error) {
      setStatus(error.response?.data?.message || "We couldn’t save your changes. Please try again.");
      setStatusType("error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="profile-page">
      <Navbar isLoggedIn />
      <section className="profile-main" aria-labelledby="profile-title">
        <div className="profile-container">
          <div className="profile-breadcrumb">
            <Link to="/">Home</Link><span aria-hidden="true">/</span><span>My profile</span>
          </div>

          <header className="profile-heading">
            <div>
              <span className="profile-eyebrow">YOUR BLOODY BUDDY ACCOUNT</span>
              <h1 id="profile-title">{activeTab.label}</h1>
              <p>{activeTab.id === "my-profile" ? "A little space for your details, requests and giving journey." : "Your account activity, thoughtfully gathered in one place."}</p>
            </div>
            <span className="profile-member-badge"><span className="profile-member-dot" aria-hidden="true" /> Donor account</span>
          </header>

          <div className="profile-dashboard">
            <aside className="profile-sidebar" aria-label="Profile navigation">
              <div className="profile-sidebar-label">ACCOUNT MENU</div>
              <nav className="profile-sidebar-nav">
                {profileTabs.map((tab) => <Link key={tab.id} to={tab.path} className={`profile-sidebar-link${activeTab.id === tab.id ? " is-active" : ""}`} aria-current={activeTab.id === tab.id ? "page" : undefined}>
                  <span className="profile-sidebar-number">{tab.number}</span><span>{tab.label}</span><span className="profile-sidebar-chevron" aria-hidden="true">›</span>
                </Link>)}
              </nav>
              <div className="profile-sidebar-foot"><span className="profile-sidebar-heart" aria-hidden="true">♥</span><p><strong>Give a little. Save a life.</strong><span>Every act of kindness counts.</span></p></div>
            </aside>
            <div className="profile-dashboard-content">
          {status && <div className={`profile-status profile-status-${statusType}`} role={statusType === "error" ? "alert" : "status"}>{status}</div>}

          {activeTab.id === "my-profile" && <div className="profile-layout">
            <section className="profile-card profile-summary" aria-label="Profile summary">
              <div className="profile-avatar" aria-hidden="true">{getInitials(profile.name)}</div>
              <div className="profile-summary-copy">
                <span className="profile-summary-kicker">BLOODY BUDDY MEMBER</span>
                <h2>{profile.name || "Your donor profile"}</h2>
                <p>{profile.email || "Your account details are kept here."}</p>
              </div>
              <div className="profile-summary-divider" />
              <div className="profile-summary-note">
                <span className="profile-heart" aria-hidden="true">♥</span>
                <p><strong>Every donor matters.</strong><br />Keeping your contact details current helps your community reach you.</p>
              </div>
              <div className="profile-blood-card">
                <span className="profile-blood-icon" aria-hidden="true">+</span>
                <span><small>YOUR BLOOD GROUP</small><strong>{profile.blood_group || "Not set"}</strong></span>
              </div>
            </section>

            <section className="profile-card profile-details" aria-labelledby="profile-details-title">
              <div className="profile-section-heading">
                <div>
                  <span className="profile-section-kicker">ACCOUNT INFORMATION</span>
                  <h2 id="profile-details-title">Personal details</h2>
                </div>
                {!isEditing && <button className="profile-edit-button" type="button" onClick={handleEdit} disabled={isLoading}>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.8 4.2 3 3M4 16l3.5-.7L16 6.8a2.1 2.1 0 0 0-3-3L4.7 12.5 4 16Z" /></svg>
                  Edit profile
                </button>}
              </div>

              {isLoading ? <div className="profile-loading" role="status">Loading your profile…</div> : (
                <form className="profile-form" onSubmit={handleSave}>
                  <div className="profile-detail-grid">
                    <label className="profile-detail-item">
                      <span className="profile-detail-label">Full name</span>
                      {isEditing ? <input name="name" value={formValues.name} onChange={handleChange} autoComplete="name" required /> : <span className="profile-detail-value">{profile.name || "Not provided"}</span>}
                    </label>
                    <label className="profile-detail-item">
                      <span className="profile-detail-label">Email address</span>
                      {isEditing ? <input name="email" type="email" value={formValues.email} onChange={handleChange} autoComplete="email" required /> : <span className="profile-detail-value">{profile.email || "Not provided"}</span>}
                    </label>
                    <label className="profile-detail-item">
                      <span className="profile-detail-label">Phone number</span>
                      {isEditing ? <input name="phone" type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} title="Enter exactly 10 digits." value={formValues.phone} onChange={handleChange} autoComplete="tel" required /> : <span className="profile-detail-value">{profile.phone || "Not provided"}</span>}
                    </label>
                    <label className="profile-detail-item">
                      <span className="profile-detail-label">Blood group</span>
                      {isEditing ? <select name="blood_group" value={formValues.blood_group} onChange={handleChange} required><option value="" disabled>Select blood group</option>{bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}</select> : <span className="profile-detail-value">{profile.blood_group || "Not provided"}</span>}
                    </label>
                    <label className="profile-detail-item">
                      <span className="profile-detail-label">Date of birth</span>
                      {isEditing ? <input name="date_of_birth" type="date" value={formValues.date_of_birth} onChange={handleChange} autoComplete="bday" required /> : <span className="profile-detail-value">{profile.date_of_birth ? new Date(profile.date_of_birth).toLocaleDateString() : "Not provided"}</span>}
                    </label>
                    <label className="profile-detail-item">
                      <span className="profile-detail-label">Pincode</span>
                      {isEditing ? <input name="pincode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} title="Enter exactly 6 digits." value={formValues.pincode} onChange={handleChange} autoComplete="postal-code" required /> : <span className="profile-detail-value">{profile.pincode || "Not provided"}</span>}
                    </label>
                    <label className="profile-detail-item profile-detail-wide">
                      <span className="profile-detail-label">Street address</span>
                      {isEditing ? <input name="address" value={formValues.address} onChange={handleChange} autoComplete="street-address" required /> : <span className="profile-detail-value">{profile.address || "Not provided"}</span>}
                    </label>
                    <label className="profile-detail-item">
                      <span className="profile-detail-label">City</span>
                      {isEditing ? <input name="city" value={formValues.city} onChange={handleChange} autoComplete="address-level2" required /> : <span className="profile-detail-value">{profile.city || "Not provided"}</span>}
                    </label>
                    <label className="profile-detail-item">
                      <span className="profile-detail-label">State</span>
                      {isEditing ? <input name="state" value={formValues.state} onChange={handleChange} autoComplete="address-level1" required /> : <span className="profile-detail-value">{profile.state || "Not provided"}</span>}
                    </label>
                  </div>

                  {isEditing && <div className="profile-form-actions">
                    <button className="profile-cancel-button" type="button" onClick={handleCancel} disabled={isSaving}>Cancel</button>
                    <button className="profile-save-button" type="submit" disabled={isSaving}>{isSaving ? "Saving…" : "Save changes"}</button>
                  </div>}
                </form>
              )}

              <div className="profile-privacy-note">
                <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="8.5" width="11" height="8" rx="2" /><path d="M7 8.5V6a3 3 0 0 1 6 0v2.5" /></svg>
                <p>Your personal information is used to support your donor account.</p>
              </div>
            </section>
          </div>}

          {activeTab.id !== "my-profile" && <section className="profile-route-panel" aria-labelledby="profile-route-title">
            <div className="profile-route-heading">
              <div><span className="profile-section-kicker">{activeTab.id === "active-requests" ? "COMMUNITY BOARD" : activeTab.id === "my-requests" ? "YOUR ACTIVITY" : "YOUR GIVING JOURNEY"}</span><h2 id="profile-route-title">{activeTab.label}</h2><p>{activeTab.id === "active-requests" ? "A live look at people in the community who need a helping hand." : activeTab.id === "my-requests" ? "Requests shared from your account, with their latest status." : "A record of the moments you showed up for someone."}</p></div>
              {activeTab.id === "active-requests" && <span className="profile-demo-badge"><i /> LIVE REQUESTS</span>}
            </div>
            {activeTab.id === "active-requests" && (activityLoading
              ? <div className="profile-loading" role="status">Loading active requests...</div>
              : activityError ? <div className="profile-status profile-status-error" role="alert">{activityError}</div>
                : activeRequests.length ? <div className="profile-request-list">{activeRequests.map((request) => <article className="profile-request-row" key={request._id}>
                  <div className="profile-request-blood">{request.blood_group}</div><div className="profile-request-info">
                    <div className="profile-request-title"><h3>Blood request</h3><span className="profile-status-pill urgent">Looking for donors</span></div>
                    <p>{getRequestArea(request)} <span> | </span> Posted {formatDate(request.createdAt)}</p>
                    <div className="profile-request-meta"><span>{request.blood_units_requested} {request.blood_units_requested === 1 ? "unit" : "units"} requested</span><span>{request._id}</span></div>
                  </div><span className="profile-row-arrow" aria-hidden="true">&gt;</span>
                </article>)}</div> : <p className="profile-demo-note">There are no active requests for you right now.</p>)}
            {(activeTab.id === "my-requests" || activeTab.id === "my-donations") && (
              activityLoading ? <div className="profile-loading" role="status">Loading your {activeTab.id === "my-requests" ? "requests" : "donations"}…</div>
                : activityError ? <div className="profile-status profile-status-error" role="alert">{activityError}</div>
                  : activeTab.id === "my-requests" ? (
                    myRequests.length ? <div className="profile-request-list">{myRequests.map((request) => <article className="profile-request-row" key={request._id}>
                      <div className="profile-request-blood">{request.blood_group}</div><div className="profile-request-info">
                        <div className="profile-request-title"><h3>Blood request</h3><span className={`profile-status-pill ${request.status === "closed" ? "complete" : "urgent"}`}>{request.status === "closed" ? "Fulfilled" : "Looking for donors"}</span></div>
                        <p>{getRequestArea(request)} <span>·</span> Posted {formatDate(request.createdAt)}</p>
                        <div className="profile-request-meta"><span>{request.blood_units_requested} {request.blood_units_requested === 1 ? "unit" : "units"} requested</span><span>{request._id}</span></div>
                      </div>
                    </article>)}</div> : <p className="profile-demo-note">You haven’t created any blood requests yet.</p>
                  ) : donations.length ? <div className="profile-request-list">{donations.map((donation) => <article className="profile-request-row profile-donation-row" key={donation._id}>
                    <div className="profile-donation-mark" aria-hidden="true">♥</div><div className="profile-request-info">
                      <div className="profile-request-title"><h3>Blood donation</h3><span className="profile-status-pill complete">Donation completed</span></div>
                      <p>{getRequestArea(donation)} <span>·</span> {formatDate(donation.updatedAt || donation.createdAt)}</p>
                      <div className="profile-request-meta"><span>Blood group {donation.blood_group}</span><span>{donation._id}</span></div>
                    </div>
                  </article>)}</div> : <p className="profile-demo-note">Your completed donations will appear here.</p>
            )}
          </section>}
            </div>
          </div>

          <Link className="profile-back-link" to="/">← Back to home</Link>
        </div>
      </section>
      <Footer />
    </main>
  );
};

export default Profile;
