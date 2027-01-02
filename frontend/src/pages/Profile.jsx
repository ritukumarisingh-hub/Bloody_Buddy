import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getCurrentUser, updateCurrentUser } from "../services/userService";
import { getUserActiveRequests, getUserDonations, getUserRequests, updateRequest } from "../services/requestService";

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
  const [acceptedRequestIds, setAcceptedRequestIds] = useState([]);
  const [expandedRequestIds, setExpandedRequestIds] = useState([]);
  const [copiedPhoneRequestId, setCopiedPhoneRequestId] = useState("");
  const [isCloseRequestModalOpen, setIsCloseRequestModalOpen] = useState(false);
  const [closeRequestUnits, setCloseRequestUnits] = useState("");
  const [selectedDonorIds, setSelectedDonorIds] = useState([]);
  const [isClosingRequest, setIsClosingRequest] = useState(false);
  const [closeRequestError, setCloseRequestError] = useState("");
  const [donations, setDonations] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const currentPath = location.pathname.replace(/\/+$/, "") || "/profile";
  const isRequestDetailsPage = currentPath.startsWith("/profile/my-requests/");
  const selectedRequestId = isRequestDetailsPage ? currentPath.split("/").slice(-1)[0] : "";
  const activeTab = profileTabs.find((tab) => tab.path === currentPath)
    || (isRequestDetailsPage ? profileTabs.find((tab) => tab.id === "my-requests") : null)
    || profileTabs[0];
  const selectedRequest = myRequests.find((request) => request._id === selectedRequestId);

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
          localStorage.removeItem("user");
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

  const handleAcceptRequest = async(request) => {
    try {
      await updateRequest(request._id, {});
      setAcceptedRequestIds((current) => current.includes(request._id) ? current : [...current, request._id]);
      setStatus("You have accepted the request.");
      setStatusType("success");
    }
    catch(e)
    {
      console.log("Error accepting request", e);
      setStatus("Failed to accept the request.");
      setStatusType("error");
    }

  };

  const toggleRequestDetails = (requestId) => {
    setExpandedRequestIds((current) => current.includes(requestId)
      ? current.filter((id) => id !== requestId)
      : [...current, requestId]);
  };

  const isRequestAccepted = (request) => {
    return request.accepted_by?.includes(profile._id) || acceptedRequestIds.includes(request._id);
  };

  const handleCopyRequestPhone = async(request) => {
    if (!request.phone) return;
    try {
      await navigator.clipboard.writeText(request.phone);
      setCopiedPhoneRequestId(request._id);
      window.setTimeout(() => setCopiedPhoneRequestId((current) => current === request._id ? "" : current), 1800);
    } catch (error) {
      console.error("Could not copy request phone number", error);
    }
  };

  const handleCopyAcceptedUserPhone = async(user) => {
    if (!user.phone) return;
    try {
      await navigator.clipboard.writeText(user.phone);
      setCopiedPhoneRequestId(user._id);
      window.setTimeout(() => setCopiedPhoneRequestId((current) => current === user._id ? "" : current), 1800);
    } catch (error) {
      console.error("Could not copy donor phone number", error);
    }
  };

  const toggleSelectedDonor = (donorId) => {
    const unitLimit = Number(closeRequestUnits);
    setSelectedDonorIds((current) => {
      if (current.includes(donorId)) return current.filter((id) => id !== donorId);
      if (!Number.isInteger(unitLimit) || unitLimit < 1 || current.length >= unitLimit) return current;
      return [...current, donorId];
    });
  };

  const handleCloseRequest = async(event) => {
    event.preventDefault();
    if (!selectedRequest) return;
    const requestedUnits = Number(selectedRequest.blood_units_requested);
    const updatedUnits = Number(closeRequestUnits);
    if (!Number.isInteger(updatedUnits) || updatedUnits < 1 || updatedUnits > requestedUnits) {
      setCloseRequestError(`Units received must be between 1 and ${requestedUnits}.`);
      return;
    }
    if (selectedDonorIds.length > updatedUnits) {
      setCloseRequestError(`Select no more than ${updatedUnits} donor${updatedUnits === 1 ? "" : "s"} for the units received.`);
      return;
    }
    setIsClosingRequest(true);
    setCloseRequestError("");
    try {
      const fulfilledBy = selectedDonorIds;
      await updateRequest(selectedRequest._id, {
        fulfilled_by: fulfilledBy,
        blood_units_fulfilled: updatedUnits,
        status: "closed",
      });
      setMyRequests((current) => current.map((request) => request._id === selectedRequest._id
        ? { ...request, fulfilled_by: fulfilledBy, blood_units_fulfilled: updatedUnits, status: "closed" }
        : request));
      setIsCloseRequestModalOpen(false);
    } catch (error) {
      setCloseRequestError(error.response?.data?.message || error.message || "Could not close this request. Please try again.");
    } finally {
      setIsClosingRequest(false);
    }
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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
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
              <button className="profile-logout-button" type="button" onClick={handleLogout}>Log out</button>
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
                : activeRequests.length ? <div className="profile-request-list profile-active-request-list">{activeRequests.map((request) => {
                  const isAccepted = isRequestAccepted(request);
                  const isExpanded = expandedRequestIds.includes(request._id);
                  return <article
                    className={`profile-request-row${isAccepted ? " is-accepted" : ""}${isExpanded ? " is-expanded" : ""}`}
                    key={request._id}
                    role={isAccepted ? "group" : undefined}
                    tabIndex={isAccepted ? 0 : undefined}
                    aria-expanded={isAccepted ? isExpanded : undefined}
                    aria-label={isAccepted ? `Accepted blood request, ${isExpanded ? "hide" : "show"} details` : undefined}
                    onClick={isAccepted ? () => toggleRequestDetails(request._id) : undefined}
                    onKeyDown={isAccepted ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        toggleRequestDetails(request._id);
                      }
                    } : undefined}
                  >
                  <div className="profile-request-blood">{request.blood_group}</div><div className="profile-request-info">
                    <div className="profile-request-title profile-active-request-title"><h3>{request.address || getRequestArea(request)}</h3><span className={`profile-status-pill profile-active-request-status ${isAccepted ? "complete" : "urgent"}`}>{isAccepted ? "Accepted" : "Looking for donors"}</span></div>
                    <p>{getRequestArea(request)} <span> | </span> Posted {formatDate(request.createdAt)}</p>
                    <div className="profile-request-meta"><span>{request.blood_units_requested} {request.blood_units_requested === 1 ? "unit" : "units"} requested</span></div>
                    {isAccepted && isExpanded && <div className="profile-accepted-details">
                      <p><strong>Requested by</strong> {request.requested_by?.name || "Name unavailable"}</p>
                      <div className="profile-accepted-phone"><span><strong>Phone</strong> {request.phone || "Phone unavailable"}</span>{request.phone && <button type="button" className="profile-copy-phone" onClick={(event) => { event.stopPropagation(); handleCopyRequestPhone(request); }}>{copiedPhoneRequestId === request._id ? "Copied" : "Copy"}</button>}</div>
                      {request.address && <p><strong>Address</strong> {request.address}</p>}
                    </div>}
                  </div>{isAccepted
                    ? <span className={`profile-request-expand-arrow${isExpanded ? " is-open" : ""}`} aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m4 6 4 4 4-4" /></svg></span>
                    : <button className="profile-accept-button" type="button" onClick={(event) => { event.stopPropagation(); handleAcceptRequest(request); }}>Accept</button>}
                </article>;
                })}</div> : <p className="profile-demo-note">There are no active requests for you right now.</p>)}
            {(activeTab.id === "my-requests" || activeTab.id === "my-donations") && (
              activityLoading ? <div className="profile-loading" role="status">Loading your {activeTab.id === "my-requests" ? "requests" : "donations"}…</div>
                : activityError ? <div className="profile-status profile-status-error" role="alert">{activityError}</div>
                  : activeTab.id === "my-requests" ? (
                    isRequestDetailsPage ? (
                      activityLoading ? <div className="profile-loading" role="status">Loading request details...</div>
                        : !selectedRequest ? <div className="profile-demo-note">This request could not be found. <Link to="/profile/my-requests">Return to My Requests</Link></div>
                          : <div className="profile-request-detail-page">
                            <Link className="profile-request-detail-back" to="/profile/my-requests">&larr; Back to My Requests</Link>
                            <div className="profile-request-detail-heading">
                              <div><span className="profile-section-kicker">REQUEST DETAILS</span><h3>{selectedRequest.address || getRequestArea(selectedRequest)}</h3><p>{getRequestArea(selectedRequest)} <span>·</span> Posted {formatDate(selectedRequest.createdAt)}</p></div>
                              <span className={`profile-status-pill ${selectedRequest.status === "closed" ? "complete" : "urgent"}`}>{selectedRequest.status === "closed" ? "Request closed" : "Open request"}</span>
                            </div>
                            <div className="profile-request-detail-summary">
                              <div><span>Blood group</span><strong>{selectedRequest.blood_group}</strong></div>
                              <div><span>Units requested</span><strong>{selectedRequest.blood_units_requested}</strong></div>
                              <div><span>Accepted users</span><strong>{selectedRequest.accepted_by?.length || 0}</strong></div>
                              {selectedRequest.status === "closed" && <div><span>Units received</span><strong>{selectedRequest.blood_units_fulfilled || 0}</strong></div>}
                            </div>
                            <div className="profile-accepted-users-heading"><div><h4>Accepted users</h4><p>Contact donors who accepted this request.</p></div><span>{selectedRequest.accepted_by?.length || 0}</span></div>
                            {selectedRequest.accepted_by?.filter(Boolean).length ? <div className="profile-accepted-users-list">{selectedRequest.accepted_by.filter(Boolean).map((user) => <article className="profile-accepted-user" key={user._id || user}>
                              <div className="profile-accepted-user-mark">{getInitials(user.name || "Donor")}</div>
                              <div className="profile-accepted-user-copy"><h5>{user.name || "Donor name unavailable"}</h5><p>{user.blood_group || "Blood group unavailable"}</p></div>
                              <div className="profile-accepted-user-contact"><span>{user.phone || "Phone unavailable"}</span>{user.phone && <button type="button" className="profile-copy-phone" onClick={() => handleCopyAcceptedUserPhone(user)}>{copiedPhoneRequestId === user._id ? "Copied" : "Copy"}</button>}</div>
                            </article>)}</div> : <p className="profile-demo-note">No users have accepted this request yet.</p>}
                            {selectedRequest.status !== "closed" && <button className="profile-close-request-button" type="button" onClick={() => {
                              setCloseRequestUnits("");
                              setSelectedDonorIds([]);
                              setCloseRequestError("");
                              setIsCloseRequestModalOpen(true);
                            }}>Close request</button>}
                          </div>
                    ) : myRequests.length ? <div className="profile-request-list">{myRequests.map((request) => <Link className="profile-request-row profile-my-request-link" to={`/profile/my-requests/${request._id}`} key={request._id}>
                      <div className="profile-request-blood">{request.blood_group}</div><div className="profile-request-info">
                        <div className="profile-request-title"><h3>{request.address || getRequestArea(request)}</h3><span className={`profile-status-pill ${request.status === "closed" ? "complete" : "urgent"}`}>{request.status === "closed" ? "Fulfilled" : "Looking for donors"}</span></div>
                        <p>{getRequestArea(request)} <span>·</span> Posted {formatDate(request.createdAt)}</p>
                        <div className="profile-request-meta"><span>{request.blood_units_requested} {request.blood_units_requested === 1 ? "unit" : "units"} requested</span><span>{request.accepted_by?.length || 0} {request.accepted_by?.length === 1 ? "accepted user" : "accepted users"}</span></div>
                      </div><span className="profile-row-arrow" aria-hidden="true">&gt;</span>
                    </Link>)}</div> : <p className="profile-demo-note">You haven’t created any blood requests yet.</p>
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
      {isCloseRequestModalOpen && selectedRequest && <div className="donor-request-overlay" role="presentation" onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isClosingRequest) setIsCloseRequestModalOpen(false);
      }}>
        <section className="donor-request-modal profile-close-request-modal" role="dialog" aria-modal="true" aria-labelledby="close-request-title">
          <div className="donor-modal-topline"><span>FINISH THIS REQUEST</span><button className="donor-modal-close" type="button" aria-label="Close dialog" onClick={() => setIsCloseRequestModalOpen(false)} disabled={isClosingRequest}>&times;</button></div>
          <div className="donor-modal-heading"><span className="donor-modal-emblem" aria-hidden="true">+</span><div><h2 id="close-request-title">Close request</h2><p>Enter the amount received and select the donors who gave blood.</p></div></div>
          <form className="donor-request-form" onSubmit={handleCloseRequest}>
            <label className="donor-modal-field donor-modal-wide">Blood units received
              <input type="number" min="1" max={selectedRequest.blood_units_requested} step="1" required value={closeRequestUnits} onChange={(event) => {
                const value = event.target.value;
                setCloseRequestUnits(value);
                setCloseRequestError("");
                const nextLimit = Number(value);
                if (Number.isInteger(nextLimit) && nextLimit >= 0) {
                  setSelectedDonorIds((current) => current.slice(0, nextLimit));
                } else {
                  setSelectedDonorIds([]);
                }
              }} placeholder={`Up to ${selectedRequest.blood_units_requested} units`} />
            </label>
            <fieldset className="profile-donors-checklist donor-modal-wide">
              <legend>Which accepted donors actually donated?</legend>
              {selectedRequest.accepted_by?.filter(Boolean).length ? selectedRequest.accepted_by.filter(Boolean).map((user) => <label className="profile-donor-check" key={user._id || user}>
                <input type="checkbox" checked={selectedDonorIds.includes(user._id)} disabled={!selectedDonorIds.includes(user._id) && (!Number.isInteger(Number(closeRequestUnits)) || Number(closeRequestUnits) < 1 || selectedDonorIds.length >= Number(closeRequestUnits))} onChange={() => toggleSelectedDonor(user._id)} />
                <span><strong>{user.name || "Donor"}</strong><small>{user.phone || "Phone unavailable"}</small></span>
              </label>) : <p className="profile-demo-note">No accepted donors to select.</p>}
            </fieldset>
            {closeRequestError && <p className="profile-status profile-status-error donor-modal-wide" role="alert">{closeRequestError}</p>}
            <button className="donor-modal-submit" type="submit" disabled={isClosingRequest}>{isClosingRequest ? "Closing request..." : "Confirm and close request"}</button>
          </form>
        </section>
      </div>}
      <Footer />
    </main>
  );
};

export default Profile;
