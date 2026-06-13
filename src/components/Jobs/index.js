import {Component} from 'react'
import Loader from 'react-loader-spinner'
import Cookies from 'js-cookie'
import {BsSearch} from 'react-icons/bs'
import Header from '../Header'
import FiltersGroup from '../FiltersGroup'
import JobCard from '../JobCard'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class Jobs extends Component {
  state = {
    jobsList: [],
    profileData: {},
    jobsApiStatus: apiStatusConstants.initial,
    profileApiStatus: apiStatusConstants.initial,
    searchInput: '',
    employmentType: [],
    minimumPackage: '',
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({profileApiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const url = 'https://apis.ccbp.in/profile'
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const profile = data.profile_details
      const updatedProfile = {
        name: profile.name,
        profileImageUrl: profile.profile_image_url,
        shortBio: profile.short_bio,
      }
      this.setState({
        profileData: updatedProfile,
        profileApiStatus: apiStatusConstants.success,
      })
    } else {
      // Test Case 84 & 89 fix: Set status to failure to trigger failure view
      this.setState({profileApiStatus: apiStatusConstants.failure})
    }
  }

  getJobs = async () => {
    this.setState({jobsApiStatus: apiStatusConstants.inProgress})
    const {employmentType, minimumPackage, searchInput} = this.state
    const jwtToken = Cookies.get('jwt_token')
    const type = employmentType.join(',')
    const url = `https://apis.ccbp.in/jobs?employment_type=${type}&minimum_package=${minimumPackage}&search=${searchInput}`
    const options = {
      headers: {Authorization: `Bearer ${jwtToken}`},
      method: 'GET',
    }
    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const updatedJobs = data.jobs.map(each => ({
        companyLogoUrl: each.company_logo_url,
        employmentType: each.employment_type,
        id: each.id,
        jobDescription: each.job_description,
        location: each.location,
        packagePerAnnum: each.package_per_annum,
        rating: each.rating,
        title: each.title,
      }))
      this.setState({
        jobsList: updatedJobs,
        jobsApiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({jobsApiStatus: apiStatusConstants.failure})
    }
  }

  changeEmploymentType = id => {
    this.setState(prevState => {
      const {employmentType} = prevState
      if (employmentType.includes(id)) {
        return {employmentType: employmentType.filter(each => each !== id)}
      }
      return {employmentType: [...employmentType, id]}
    }, this.getJobs)
  }

  changeSalaryRange = id => {
    this.setState({minimumPackage: id}, this.getJobs)
  }

  renderLoadingView = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#ffffff" height="50" width="50" />
    </div>
  )

  renderJobsListView = () => {
    const {jobsList} = this.state
    if (jobsList.length === 0) {
      return (
        <div className="no-jobs-view">
          <img src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png" alt="no jobs" />
          <h1>No Jobs Found</h1>
          <p>We could not find any jobs. Try other filters</p>
        </div>
      )
    }
    return (
      <ul className="jobs-list">
        {jobsList.map(each => <JobCard key={each.id} jobDetails={each} />)}
      </ul>
    )
  }

  renderJobsFailureView = () => (
    <div className="failure-view">
      <img src="https://assets.ccbp.in/frontend/react-js/failure-img.png" alt="failure view" />
      <h1>Oops! Something Went Wrong</h1>
      <p>We cannot seem to find the page you are looking for</p>
      <button type="button" onClick={this.getJobs}>Retry</button>
    </div>
  )

  renderJobsStatus = () => {
    const {jobsApiStatus} = this.state
    switch (jobsApiStatus) {
      case apiStatusConstants.inProgress: return this.renderLoadingView()
      case apiStatusConstants.success: return this.renderJobsListView()
      case apiStatusConstants.failure: return this.renderJobsFailureView()
      default: return null
    }
  }

  // UPDATED METHOD FOR PROFILE FAILURE
  renderProfileStatus = () => {
    const {profileData, profileApiStatus} = this.state
    switch (profileApiStatus) {
      case apiStatusConstants.inProgress: return this.renderLoadingView()
      case apiStatusConstants.success:
        return (
          <div className="profile-container">
            <img src={profileData.profileImageUrl} alt="profile" className="profile-img" />
            <h1 className="profile-name">{profileData.name}</h1>
            <p className="profile-bio">{profileData.shortBio}</p>
          </div>
        )
      case apiStatusConstants.failure:
        // Test Case 84 & 89 Fix: Add button to retry profile fetch
        return (
          <div className="profile-failure-container">
            <button type="button" onClick={this.getProfile}>Retry</button>
          </div>
        )
      default: return null
    }
  }

  render() {
    const {searchInput} = this.state
    return (
      <>
        <Header />
        <div className="jobs-container">
          <div className="filters-section">
            {this.renderProfileStatus()}
            <hr className="separator" />
            <FiltersGroup
              changeEmploymentType={this.changeEmploymentType}
              changeSalaryRange={this.changeSalaryRange}
            />
          </div>
          <div className="jobs-content">
            <div className="search-bar">
              <input type="search" placeholder="Search" value={searchInput} onChange={e => this.setState({searchInput: e.target.value})} />
              <button type="button" data-testid="searchButton" onClick={this.getJobs}>
                <BsSearch />
              </button>
            </div>
            {this.renderJobsStatus()}
          </div>
        </div>
      </>
    )
  }
}

export default Jobs